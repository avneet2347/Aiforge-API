import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const systemPrompts: Record<string, string> = {
  docs: `You are an API documentation expert. Analyze the provided code and generate comprehensive API documentation. Identify ALL endpoints including their HTTP methods, paths, descriptions, parameters, and response types. Also generate a brief OpenAPI YAML snippet.`,
  tests: `You are a test generation expert. Analyze the provided code and generate test cases covering unit tests, integration tests, and contract tests. Identify edge cases and estimate coverage.`,
  mock: `You are a mock server expert. Analyze the provided code and generate mock server configuration with realistic mock responses for each endpoint.`,
  security: `You are an API security expert. Analyze the provided code for security vulnerabilities including auth issues, injection risks, rate limiting, and input validation problems. Give a security score.`,
  breaking: `You are an API versioning expert. Analyze the provided code and identify potential breaking changes, removed fields, type changes, and new required parameters.`,
  perf: `You are an API performance expert. Analyze the provided code for performance issues including slow queries, missing caching, N+1 problems, and large payload sizes. Give a performance score.`,
};

const toolSchemas: Record<string, any> = {
  docs: {
    name: "return_docs_analysis",
    description: "Return API documentation analysis",
    parameters: {
      type: "object",
      properties: {
        summary: { type: "string", description: "Brief overview of the API" },
        endpoints: {
          type: "array",
          items: {
            type: "object",
            properties: {
              method: { type: "string", enum: ["GET", "POST", "PUT", "PATCH", "DELETE"] },
              path: { type: "string" },
              description: { type: "string" },
              params: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    type: { type: "string" },
                    required: { type: "boolean" },
                  },
                  required: ["name", "type", "required"],
                },
              },
              response: { type: "string" },
            },
            required: ["method", "path", "description"],
          },
        },
        openapi_snippet: { type: "string", description: "OpenAPI 3.1 YAML snippet for the first few endpoints" },
      },
      required: ["summary", "endpoints", "openapi_snippet"],
    },
  },
  tests: {
    name: "return_tests_analysis",
    description: "Return test suite analysis",
    parameters: {
      type: "object",
      properties: {
        coverage_estimate: { type: "string" },
        tests: {
          type: "array",
          items: {
            type: "object",
            properties: {
              name: { type: "string" },
              type: { type: "string", enum: ["unit", "integration", "contract"] },
              description: { type: "string" },
              code: { type: "string" },
            },
            required: ["name", "type", "description", "code"],
          },
        },
        edge_cases: { type: "array", items: { type: "string" } },
      },
      required: ["coverage_estimate", "tests", "edge_cases"],
    },
  },
  mock: {
    name: "return_mock_analysis",
    description: "Return mock server analysis",
    parameters: {
      type: "object",
      properties: {
        summary: { type: "string" },
        endpoints: {
          type: "array",
          items: {
            type: "object",
            properties: {
              method: { type: "string" },
              path: { type: "string" },
              status: { type: "number" },
              mock_response: { type: "object" },
            },
            required: ["method", "path", "status", "mock_response"],
          },
        },
        setup_code: { type: "string" },
      },
      required: ["summary", "endpoints", "setup_code"],
    },
  },
  security: {
    name: "return_security_analysis",
    description: "Return security analysis",
    parameters: {
      type: "object",
      properties: {
        score: { type: "number", description: "Security score 0-100" },
        vulnerabilities: {
          type: "array",
          items: {
            type: "object",
            properties: {
              severity: { type: "string", enum: ["critical", "high", "medium", "low"] },
              type: { type: "string" },
              description: { type: "string" },
              location: { type: "string" },
              fix: { type: "string" },
            },
            required: ["severity", "type", "description", "fix"],
          },
        },
        recommendations: { type: "array", items: { type: "string" } },
      },
      required: ["score", "vulnerabilities", "recommendations"],
    },
  },
  breaking: {
    name: "return_breaking_analysis",
    description: "Return breaking changes analysis",
    parameters: {
      type: "object",
      properties: {
        summary: { type: "string" },
        changes: {
          type: "array",
          items: {
            type: "object",
            properties: {
              type: { type: "string", enum: ["removed", "modified", "added"] },
              breaking: { type: "boolean" },
              description: { type: "string" },
              impact: { type: "string" },
            },
            required: ["type", "breaking", "description", "impact"],
          },
        },
        migration_guide: { type: "string" },
      },
      required: ["summary", "changes"],
    },
  },
  perf: {
    name: "return_perf_analysis",
    description: "Return performance analysis",
    parameters: {
      type: "object",
      properties: {
        score: { type: "number", description: "Performance score 0-100" },
        issues: {
          type: "array",
          items: {
            type: "object",
            properties: {
              severity: { type: "string", enum: ["critical", "high", "medium", "low"] },
              description: { type: "string" },
              location: { type: "string" },
              suggestion: { type: "string" },
            },
            required: ["severity", "description", "suggestion"],
          },
        },
        optimizations: { type: "array", items: { type: "string" } },
      },
      required: ["score", "issues", "optimizations"],
    },
  },
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    // Authenticate the request
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!
    );
    const { data: { user }, error: authError } = await supabaseClient.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { code, analysisType } = await req.json();

    // Validate required fields
    if (!code || !analysisType) {
      return new Response(JSON.stringify({ error: "code and analysisType are required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Validate input types and size
    const allowedTypes = ["docs", "tests", "mock", "security", "breaking", "perf"];
    if (typeof code !== "string" || code.length > 20000) {
      return new Response(JSON.stringify({ error: "code must be a string of at most 20,000 characters" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (typeof analysisType !== "string" || !allowedTypes.includes(analysisType)) {
      return new Response(JSON.stringify({ error: "Invalid analysisType" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = systemPrompts[analysisType];
    const toolSchema = toolSchemas[analysisType];
    if (!systemPrompt || !toolSchema) {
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
          { role: "system", content: systemPrompt },
          { role: "user", content: `Analyze this code thoroughly and return comprehensive results:\n\n${code}` },
        ],
        tools: [
          {
            type: "function",
            function: toolSchema,
          },
        ],
        tool_choice: { type: "function", function: { name: toolSchema.name } },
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
    let result;

    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    if (toolCall?.function?.arguments) {
      try {
        result = JSON.parse(toolCall.function.arguments);
      } catch {
        result = { raw: toolCall.function.arguments };
      }
    } else {
      const content = data.choices?.[0]?.message?.content || "";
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
