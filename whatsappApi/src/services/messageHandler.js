import whatsappService from "../services/whatsappService.js";
import { appendToSheet } from "../services/googleSheetsService.js";

class MessageHandler {
  constructor() {
    this.assistantState = {};
  }

  // ✅ MENÚ PRINCIPAL
  async sendWelcomeMenu(to, messageId) {
    const buttons = [
      {
        type: "reply",
        reply: { id: "services", title: "📊 Registrar Inventario" },
      },
    ];

    const response = {
      type: "interactive",
      interactive: {
        type: "button",
        body: {
          text: "👋 Bienvenido al Sistema de Inventario Diario SENIAT\n\nElige una opción:",
        },
        action: { buttons },
      },
    };

    await whatsappService.sendMessage(to, response, messageId);
  }

  // ✅ MANEJO DE OPCIONES DEL MENÚ
  async handleMenuOption(to, option, messageId) {
    let response = "";

    switch (option) {
      case "services":
        this.assistantState[to] = { step: "inventory" };
        response = `📊 *Registro de Inventario Activo*  

💬 Indícame la información del producto que deseas registrar.  

Ejemplo:  
- Entrada: "Fecha 02/09/2025, Código 123, Producto Harina, UM Kg, Entrada 50, Factura 001, Costo 2.5"  
- Salida: "Fecha 02/09/2025, Código 123, Producto Harina, UM Kg, Salida 10, Factura 002, Costo 2.5"  

⚠️ El sistema automáticamente agregará la *hora exacta de registro*.  

💡 _Escribe 'cancelar' para volver al menú principal_`;
        await whatsappService.sendMessage(to, response, messageId);
        break;

      default:
        await whatsappService.sendMessage(to, "❌ Opción inválida.", messageId);
    }
  }

  // ✅ REGISTRO DE INVENTARIO
  async saveInventoryFlow(to, messageText) {
    try {
      const timestamp = new Date().toLocaleString("es-VE", {
        timeZone: "America/Caracas",
      });

      // Parsear el mensaje
      const parts = messageText.split(",");
      const data = {};
      parts.forEach((part) => {
        const [key, value] = part.split(":").map((p) => p.trim());
        if (key && value) {
          data[key.toLowerCase()] = value;
        }
      });

      const row = [
        data["fecha"] || timestamp.split(",")[0],
        data["código"] || data["codigo"] || "",
        data["producto"] || "",
        data["um"] || data["unidad"] || "",
        data["entrada"] || "",
        data["salida"] || "",
        data["existencia"] || "",
        data["factura"] || "",
        data["costo"] || "",
        data["valor total"] || "",
        timestamp, // ✅ Nueva columna Fecha/Hora Registro
      ];

      await appendToSheet(row);

      await whatsappService.sendMessage(
        to,
        `✅ Registro guardado exitosamente.\n\n📝 Datos:\n${JSON.stringify(
          row,
          null,
          2
        )}`
      );
    } catch (err) {
      console.error("❌ Error guardando inventario:", err);
      await whatsappService.sendMessage(
        to,
        "❌ No se pudo guardar el registro."
      );
    }
  }
}

export default new MessageHandler();
