import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const systemPrompts: Record<string, string> = {
  docs: `You are an API documentation expert. Analyze the provided code and generate comprehensive API documentation.
Return a JSON object with:
- "endpoints": array of { "method": "GET|POST|PUT|DELETE", "path": string, "description": string, "params": array of { "name": string, "type": string, "required": boolean }, "response": string }
- "summary": string (brief overview)
- "openapi_snippet": string (a sample OpenAPI YAML snippet for the first 3 endpoints)`,

  tests: `You are a test generation expert. Analyze the provided code and generate test cases.
Return a JSON object with:
- "tests": array of { "name": string, "type": "unit|integration|contract", "description": string, "code": string }
- "coverage_estimate": string (estimated coverage percentage)
- "edge_cases": array of strings describing edge cases found`,

  mock: `You are a mock server expert. Analyze the provided code and generate mock server configuration.
Return a JSON object with:
- "endpoints": array of { "method": string, "path": string, "mock_response": any, "status": number }
- "setup_code": string (Express.js mock server setup code)
- "summary": string`,

  security: `You are an API security expert. Analyze the provided code for security vulnerabilities.
Return a JSON object with:
- "vulnerabilities": array of { "severity": "critical|high|medium|low", "type": string, "description": string, "location": string, "fix": string }
- "score": number (0-100 security score)
- "recommendations": array of strings`,

  breaking: `You are an API versioning expert. Analyze the provided code for potential breaking changes.
Return a JSON object with:
- "changes": array of { "type": "removed|modified|added", "breaking": boolean, "description": string, "impact": string }
- "summary": string
- "migration_guide": string`,

  perf: `You are an API performance expert. Analyze the provided code for performance issues.
Return a JSON object with:
- "issues": array of { "severity": "critical|high|medium|low", "description": string, "location": string, "suggestion": string }
- "score": number (0-100 performance score)
- "optimizations": array of strings`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { code, analysisType } = await req.json();

    if (!code || !analysisType) {
      return new Response(JSON.stringify({ error: "code and analysisType are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = systemPrompts[analysisType];
    if (!systemPrompt) {
      return new Response(JSON.stringify({ error: "Invalid analysis type" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt + "\n\nIMPORTANT: Return ONLY valid JSON, no markdown or code fences." },
          { role: "user", content: `Analyze this code:\n\n${code}` },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "return_analysis",
              description: "Return the analysis result as structured JSON",
              parameters: {
                type: "object",
                properties: {
                  result: {
                    type: "object",
                    description: "The full analysis result object",
                  },
                },
                required: ["result"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "return_analysis" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again shortly." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI analysis failed" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    console.log("AI response:", JSON.stringify(data).slice(0, 2000));
    let result;

    // Extract from tool call
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      try {
        const parsed = JSON.parse(toolCall.function.arguments);
        result = parsed.result || parsed;
        console.log("Extracted from tool call");
      } catch {
        result = { raw: toolCall.function.arguments };
        console.log("Failed to parse tool call args");
      }
    } else {
      // Fallback: parse content
      const content = data.choices?.[0]?.message?.content || "";
      console.log("No tool call, content length:", content.length);
      try {
        result = JSON.parse(content.replace(/```json?\n?/g, "").replace(/```/g, "").trim());
      } catch {
        result = { raw: content };
      }
    }

    return new Response(JSON.stringify({ result, analysisType }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-code error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
