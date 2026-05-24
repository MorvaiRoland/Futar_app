import type { Delivery, DeliveryStatus, CarLog, Tour } from '../data/types';

const SPREADSHEET_ID = '1yEHy9deNFicihNrVSXJxSuOuMJ7-ybRlMIxzUgabm3w';
const RANGE = 'Munkalap1!A2:J'; // A to J (added Date=I, TourId=J)
const KMLOG_RANGE = 'KmLog!A2:F';
const SHEET_NAME = 'Munkalap1';

// --- Helper ---
const handleResponse = async (response: Response) => {
  if (!response.ok) {
    if (response.status === 401) throw new Error('AUTH_EXPIRED');
    const errText = await response.text();
    throw new Error(`Google Sheets API Hiba: ${response.status} ${response.statusText} - ${errText}`);
  }
};

// --- Fetch all deliveries (with date + tourId from cols I, J) ---
export const fetchDeliveriesFromSheet = async (accessToken: string): Promise<Delivery[]> => {
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${RANGE}`,
    { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' } }
  );
  await handleResponse(response);

  const data = await response.json();
  const rows: any[][] = data.values || [];

  return rows.map((row: any[], index: number) => ({
    id: index.toString(),
    town: row[0] || '',
    address: row[1] || '',
    name: row[2] || '',
    phone: row[3] || '',
    quantity: parseInt(row[4] || '1', 10),
    price: parseInt((row[5] || '0').replace(/\D/g, ''), 10),
    paymentMethod: row[6] === 'Bankkártya' ? 'Bankkártya' : 'Készpénz',
    status: (row[7] as DeliveryStatus) || 'PENDING',
    date: row[8] || '',
    tourId: row[9] || '1',
    rowIndex: index + 2,
  }));
};

// --- Group deliveries into Tours ---
export const groupDeliveriesIntoTours = (deliveries: Delivery[]): Tour[] => {
  const map = new Map<string, Tour>();

  deliveries.forEach(d => {
    const date = d.date || 'ismeretlen';
    const tourIndex = d.tourId || '1';
    const id = `${date}-${tourIndex}`;

    if (!map.has(id)) {
      map.set(id, { id, date, tourIndex, deliveries: [] });
    }
    map.get(id)!.deliveries.push(d);
  });

  // Sort by date descending (newest first)
  return Array.from(map.values()).sort((a, b) => b.date.localeCompare(a.date));
};

// --- Update status in col H ---
export const updateDeliveryStatusInSheet = async (
  accessToken: string,
  rowIndex: number,
  status: DeliveryStatus
) => {
  const range = `${SHEET_NAME}!H${rowIndex}`;
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [[status]] }),
    }
  );
  await handleResponse(response);
};

// --- Update full delivery row (A-J) ---
export const updateDeliveryRowInSheet = async (
  accessToken: string,
  delivery: Delivery
) => {
  if (!delivery.rowIndex) return;
  const range = `${SHEET_NAME}!A${delivery.rowIndex}:J${delivery.rowIndex}`;
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${range}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        values: [[
          delivery.town,
          delivery.address,
          delivery.name,
          delivery.phone,
          delivery.quantity,
          delivery.price,
          delivery.paymentMethod,
          delivery.status,
          delivery.date || '',
          delivery.tourId || '1',
        ]],
      }),
    }
  );
  await handleResponse(response);
};

// --- Delete a delivery row (clear the row) ---
export const clearDeliveryRowInSheet = async (
  accessToken: string,
  rowIndex: number
) => {
  const range = `${SHEET_NAME}!A${rowIndex}:J${rowIndex}`;
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${range}:clear`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    }
  );
  await handleResponse(response);
};

// --- Fetch KmLog ---
export const fetchKmLogsFromSheet = async (accessToken: string): Promise<CarLog[]> => {
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${KMLOG_RANGE}`,
    { headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' } }
  );
  if (response.status === 404 || response.status === 400) return []; // Sheet might not exist yet
  await handleResponse(response);

  const data = await response.json();
  const rows: any[][] = data.values || [];

  return rows.map(row => ({
    date: row[0] || '',
    tourId: row[1] || '',
    car: row[2] || '',
    startKm: parseInt(row[3] || '0', 10),
    endKm: row[4] ? parseInt(row[4], 10) : undefined,
  }));
};

// --- Append CarLog row to KmLog sheet ---
export const appendCarLogToSheet = async (
  accessToken: string,
  log: CarLog
) => {
  const range = `KmLog!A:F`;
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${range}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        values: [[log.date, log.tourId, log.car, log.startKm, log.endKm ?? '', '']],
      }),
    }
  );
  await handleResponse(response);
};
