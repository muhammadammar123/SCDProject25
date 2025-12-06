const mongoose = require('./connection'); // MongoDB connection
const recordUtils = require('./record');
const vaultEvents = require('../events');
const fs = require('fs');
const path = require('path');

/* ======================================================
   SCHEMA
====================================================== */
const recordSchema = new mongoose.Schema({
  name: { type: String, required: true },
  value: { type: String, required: true },
  created: { type: Date, default: Date.now }
});

const Record = mongoose.model('Record', recordSchema);

/* ======================================================
   ADD RECORD
====================================================== */
async function addRecord({ name, value }) {
  recordUtils.validateRecord({ name, value });
  const newRecord = new Record({ name, value });
  await newRecord.save();

  createBackup(); // AUTO BACKUP

  vaultEvents.emit('recordAdded', newRecord);
  return newRecord;
}

/* ======================================================
   LIST RECORDS
====================================================== */
async function listRecords() {
  return await Record.find();
}

/* ======================================================
   UPDATE RECORD
====================================================== */
async function updateRecord(id, newName, newValue) {
  const updated = await Record.findByIdAndUpdate(
    id,
    { name: newName, value: newValue },
    { new: true }
  );

  if (updated) vaultEvents.emit('recordUpdated', updated);
  return updated;
}

/* ======================================================
   DELETE RECORD
====================================================== */
async function deleteRecord(id) {
  const deleted = await Record.findByIdAndDelete(id);

  if (deleted) {
    createBackup(); // AUTO BACKUP
    vaultEvents.emit('recordDeleted', deleted);
  }

  return deleted;
}

/* ======================================================
   SEARCH (case-insensitive)
====================================================== */
async function searchRecords(keyword) {
  const regex = new RegExp(keyword, 'i'); // case-insensitive
  return await Record.find({
    $or: [{ name: regex }, { _id: keyword }]
  });
}

/* ======================================================
   SORT RECORDS
====================================================== */
async function sortRecords(field, order) {
  const sortObj = {};
  if (field === 'name') sortObj.name = order === 'asc' ? 1 : -1;
  if (field === 'date') sortObj.created = order === 'asc' ? 1 : -1;

  return await Record.find().sort(sortObj);
}

/* ======================================================
   EXPORT DATA
====================================================== */
async function exportData() {
  const data = await Record.find();
  const exportPath = path.join(__dirname, '..', 'export.txt');

  const content =
    `==== Vault Export ====\n` +
    `Exported: ${new Date().toISOString()}\n` +
    `Total Records: ${data.length}\n\n` +
    data
      .map(
        (r) =>
          `ID: ${r._id}\nName: ${r.name}\nValue: ${r.value}\nCreated: ${r.created}\n---`
      )
      .join('\n');

  fs.writeFileSync(exportPath, content);

  return exportPath;
}

/* ======================================================
   AUTO BACKUP
====================================================== */
async function createBackup() {
  const data = await Record.find();
  const backupDir = path.join(__dirname, '..', 'backups');

  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);

  const filename = `backup_${new Date().toISOString().replace(/[:]/g, '-')}.json`;
  const filePath = path.join(backupDir, filename);

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log(`📦 Backup created: ${filename}`);
}

/* ======================================================
   STATISTICS
====================================================== */
async function getStatistics() {
  const data = await Record.find();
  if (data.length === 0) return null;

  const total = data.length;

  const longestNameRec = data.reduce((max, r) =>
    r.name.length > max.name.length ? r : max
  );

  const earliest = data.reduce((min, r) =>
    r.created < min.created ? r : min
  );

  const latest = data.reduce((max, r) =>
    r.created > max.created ? r : max
  );

  return {
    totalRecords: total,
    longestName: longestNameRec.name,
    longestNameLength: longestNameRec.name.length,
    earliestRecord: earliest.created,
    latestRecord: latest.created
  };
}

module.exports = {
  addRecord,
  listRecords,
  updateRecord,
  deleteRecord,
  searchRecords,
  sortRecords,
  exportData,
  getStatistics
};

