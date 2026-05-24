import type { Delivery, DeliveryStatus } from '../data/types';

const SPREADSHEET_ID = '1yEHy9deNFicihNrVSXJxSuOuMJ7-ybRlMIxzUgabm3w';
const RANGE = 'Munkalap1!A2:H'; // Assumes data starts at row 2, columns A to H

export const fetchDeliveriesFromSheet = async (accessToken: string): Promise<Delivery[]> => {
  if (!SPREADSHEET_ID) {
    throw new Error('Spreadsheet ID is not configured yet.');
  }

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${RANGE}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    const errText = await response.text();
    throw new Error(`Google Sheets API Hiba: ${response.status} ${response.statusText} - ${errText}`);
  }

  const data = await response.json();
  const rows = data.values || [];

  return rows.map((row: any[], index: number) => {
    // Assuming structure:
    // A=Település, B=Cím, C=Név, D=Telefonszám, E=Darab, F=Ár, G=Fizetési mód, H=Státusz
    return {
      id: index.toString(),
      town: row[0] || '',
      address: row[1] || '',
      name: row[2] || '',
      phone: row[3] || '',
      quantity: parseInt(row[4] || '1', 10),
      price: parseInt((row[5] || '0').replace(/\D/g, ''), 10),
      paymentMethod: row[6] === 'Bankkártya' ? 'Bankkártya' : 'Készpénz',
      status: (row[7] as DeliveryStatus) || 'PENDING',
      rowIndex: index + 2, // 1-based index, +1 for header
    };
  });
};

export const updateDeliveryStatusInSheet = async (
  accessToken: string,
  rowIndex: number,
  status: DeliveryStatus
) => {
  if (!SPREADSHEET_ID) {
    throw new Error('Spreadsheet ID is not configured yet.');
  }

  // Update only column H (Státusz)
  const range = `Munkalap1!H${rowIndex}`;

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        values: [[status]],
      }),
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('AUTH_EXPIRED');
    }
    throw new Error('Failed to update status in Google Sheets');
  }
};
