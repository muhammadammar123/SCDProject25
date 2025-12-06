function validateRecord(record) {
  if (!record.name || !record.value) {
    throw new Error('Record must have both name and value.');
  }
}

function generateId() {
  return Date.now();
}

function currentTimestamp() {
  return new Date().toISOString();
}

module.exports = { validateRecord, generateId, currentTimestamp };

