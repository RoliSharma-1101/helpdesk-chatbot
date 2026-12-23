// Chat logic. No server: all data is sample data kept in memory.
const MENU = ['New complaint', 'Check status', 'Close complaint', 'Update name'];

function createBot(makeOtp = () => String(Math.floor(1000 + Math.random() * 9000))) {
  const complaints = [];
  let step = 'menu', intent = '', otp = '', verified = false, name = 'Guest';

  const reply = (text, options = []) => ({ text, options });
  const menu = (text) => { step = 'menu'; return reply(text, MENU); };

  function start() {
    if (intent === 'New complaint') { step = 'describe'; return reply('Describe your problem.'); }
    if (intent === 'Update name') { step = 'name'; return reply('Type your new name.'); }
    if (intent === 'Close complaint') {
      const open = complaints.filter(c => c.status === 'Open').map(c => c.id);
      if (!open.length) return menu('You have no open complaints.');
      step = 'close';
      return reply('Choose the complaint to close.', open);
    }
    if (!complaints.length) return menu('You have no complaints.');
    return menu(complaints.map(c => `${c.id}: ${c.status}\n${c.text}`).join('\n\n'));
  }

  return {
    greet: () => menu('Hello! How can I help you?'),
    send(input) {
      const value = input.trim();
      if (!value) return reply('Please type a message.');
      if (value.toLowerCase() === 'menu') return menu('Choose an option.');
      if (step === 'menu') {
        if (!MENU.includes(value)) return menu('Please choose an option.');
        intent = value;
        if (verified) return start();
        step = 'mobile';
        return reply('Enter a 10-digit mobile number. Use a sample number.');
      }
      if (step === 'mobile') {
        if (!/^\d{10}$/.test(value)) return reply('Enter exactly 10 digits.');
        otp = makeOtp(); step = 'otp';
        return reply(`Demo OTP: ${otp}\nType this OTP.`);
      }
      if (step === 'otp') {
        if (value !== otp) return reply('Wrong OTP. Try again.');
        verified = true;
        return start();
      }
      if (step === 'describe') {
        const id = `CMP-${String(complaints.length + 1).padStart(3, '0')}`;
        complaints.push({ id, text: value, status: 'Open' });
        return menu(`Complaint saved. Your ID is ${id}.`);
      }
      if (step === 'close') {
        const found = complaints.find(c => c.id === value.toUpperCase() && c.status === 'Open');
        if (!found) return reply('Choose an open complaint ID. Type menu to go back.', complaints.filter(c => c.status === 'Open').map(c => c.id));
        found.status = 'Closed';
        return menu(`${found.id} is now closed.`);
      }
      name = value;
      return menu(`Your name is now ${name}.`);
    }
  };
}

if (typeof module !== 'undefined') module.exports = { createBot };
