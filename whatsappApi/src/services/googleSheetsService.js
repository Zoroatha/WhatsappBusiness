import { google } from "googleapis";
import dotenv from "dotenv";

dotenv.config();

const auth = new google.auth.GoogleAuth({
  credentials: {
    type: "service_account",
    project_id: process.env.GOOGLE_PROJECT_ID,
    private_key_id: process.env.GOOGLE_PRIVATE_KEY_ID,
    private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    client_email: process.env.GOOGLE_CLIENT_EMAIL,
    client_id: process.env.GOOGLE_CLIENT_ID,
  },
  scopes: ["https://www.googleapis.com/auth/spreadsheets"],
});

const sheets = google.sheets({ version: "v4", auth });

// ✅ ID de tu hoja de inventario SENIAT
const SPREADSHEET_ID = process.env.GOOGLE_SHEET_ID;
const SHEET_NAME = "Inventario"; // 👈 Cambia si tu pestaña se llama distinto

/**
 * ✅ Agregar una fila al libro de inventario
 * @param {Array} row - Datos a insertar
 */
export async function appendToSheet(row) {
  try {
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A:K`, // A-J son tus columnas, K = Fecha/Hora Registro
      valueInputOption: "USER_ENTERED",
      resource: {
        values: [row],
      },
    });

    console.log("✅ Registro agregado a Google Sheets:", row);
  } catch (err) {
    console.error("❌ Error al escribir en Google Sheets:", err);
    throw err;
  }
}

/**
 * ✅ Crear encabezados si la hoja está vacía
 */
export async function setupSheet() {
  try {
    const headers = [
      [
        "Fecha",
        "Código",
        "Descripción del producto",
        "Unidad de Medida",
        "Entradas",
        "Salidas",
        "Existencia Final",
        "Nº Factura / Documento",
        "Costo Unitario",
        "Valor Total",
        "Fecha/Hora Registro", // 👈 Columna nueva
      ],
    ];

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A1:K1`,
      valueInputOption: "USER_ENTERED",
      resource: { values: headers },
    });

    console.log("✅ Encabezados configurados en la hoja.");
  } catch (err) {
    console.error("❌ Error configurando encabezados:", err);
  }
}
