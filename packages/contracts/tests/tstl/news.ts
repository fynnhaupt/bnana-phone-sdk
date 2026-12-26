export function sendShift(this: void, characterId: string): void {
  const sent = exports['bnana-phone-data'].sendMail(characterId, {
    sender: 'Job Center',
    icon: 'briefcase',
    color: 'teal',
    subject: 'Night shift at the docks',
    text: 'We need a driver tonight.',
    details: [{ label: 'Pay', value: '$80 per run' }]
  });
  if (!sent.ok) print(sent.error);
}

export function tellPaycheck(this: void, source: number): void {
  exports['bnana-phone-data'].push('bank', source, 'booked', {
    balance: 500,
    activity: { id: '1', kind: 'paycheck', title: 'Paycheck', amount: 500, at: 0 }
  });
  // @ts-expect-error -- `push` checks the data of an event, also through `exports`
  exports['bnana-phone-data'].push('bank', source, 'booked', { balance: '500' });
}
