import { pick, t } from '../i18n';

export type BrokerMessage = {
  id: string;
  /** us — письмо от нас, broker — ответ брокера, call — запись звонка. */
  kind: 'us' | 'broker' | 'call';
  author: string;
  /** Время в ISO. */
  at: string;
  text: string;
};

export type BrokerTemplate = keyof typeof t.broker.templates;

/** Автоответ брокера на каждый шаблон. */
export const autoReplies: Record<BrokerTemplate | 'other', string> = {
  delay: pick(
    'Thanks for the heads-up. We notified the receiver and confirmed the updated delivery window.',
    'Дякую, що попередили. Передали отримувачу, нове вікно доставки погоджено.',
  ),
  detention: pick(
    'Detention noted. Include arrival and departure times on the invoice and we will reimburse.',
    'Простій зафіксовано. Вкажіть час прибуття і виїзду в рахунку — компенсуємо.',
  ),
  breakdown: pick(
    'Keep us posted. If repair takes longer than 4 hours we will arrange a recovery truck.',
    'Тримайте в курсі. Якщо ремонт довше 4 годин — шукатимемо заміну.',
  ),
  quantity: pick(
    'Please send a photo of the BOL with the actual count so we can verify with the shipper.',
    'Надішліть фото ТТН з фактичною кількістю, уточнимо з відправником.',
  ),
  delivered: pick(
    'Received, thank you. Standing by for the signed POD to process payment.',
    'Отримали, дякуємо. Чекаємо підтвердження доставки для оплати.',
  ),
  other: pick('Received, thank you.', 'Отримали, дякуємо.'),
};

/** Стартовая переписка по грузу Hart Freight (Truck 214). */
export const seedBrokerThreads: Record<string, BrokerMessage[]> = {
  hart: [
    {
      id: 'b1',
      kind: 'broker',
      author: 'Hart Freight',
      at: '2026-10-28T11:30',
      text: pick(
        'Please confirm ETA to South Park Warehouse.',
        'Підтвердіть, будь ласка, ETA на South Park Warehouse.',
      ),
    },
    {
      id: 'b2',
      kind: 'us',
      author: 'Alex Mercer',
      at: '2026-10-28T11:40',
      text: pick(
        'Driver is already on site, waiting in the unloading queue.',
        'Водій уже на складі, стоїть у черзі на розвантаження.',
      ),
    },
    {
      id: 'b3',
      kind: 'call',
      author: 'Alex Mercer',
      at: '2026-10-28T13:58',
      text: pick(
        'Call with Hart Freight: approved $150 detention for waiting over 2 hours.',
        'Дзвінок з Hart Freight: простій понад 2 год погодили, $150 за простій.',
      ),
    },
  ],
};
