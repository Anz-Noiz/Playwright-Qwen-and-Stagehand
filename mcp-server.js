import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server(
  {
    name: "qa-ai-server",
    version: "1.0.0"
  },
  {
    capabilities: {
      tools: {}
    }
  }
);

server.tool(
  "generate_test_cases",
  {
    url: "string"
  },
  async ({ url }) => {

    const testCases = [
      {
        name: "Login válido",
        steps: [
          "Ir a la página de login",
          "Ingresar email válido",
          "Ingresar contraseña válida",
          "Presionar login",
          "Verificar dashboard"
        ]
      },
      {
        name: "Login inválido",
        steps: [
          "Ir a login",
          "Ingresar email incorrecto",
          "Ingresar password incorrecto",
          "Presionar login",
          "Verificar mensaje error"
        ]
      }
    ];

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(testCases, null, 2)
        }
      ]
    };
  }
);

const transport = new StdioTransport();
await server.connect(transport);