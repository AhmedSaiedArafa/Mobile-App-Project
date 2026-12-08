let clipboard = '';
module.exports = {
  setStringAsync: jest.fn(async (text) => { clipboard = text; }),
  getStringAsync: jest.fn(async () => clipboard),
};
