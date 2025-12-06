const fs = require("fs");
const path = require("path");

const fileDB = require("./file");
const recordUtils = require("./record");
const vaultEvents = require("../events");

/* ======================================================
   ADD RECORD
====================================================== */
function addRecord({ name, value }) {
  recordUtils.validateRecord({ name, value });

  const data = fileDB.readDB();

  const newRecord = {
    id: recordUtils.generateId(),
    name,
    value,
    created: recordUtils.currentTimestamp()
  };

  data.push(newRecord);
  fileDB.writeDB(data);

  createBackup(data); // AUTO BACKUP

  vaultEvents.emit("recordAdded", newRecord);
  return newRecord;
}

/* ======================================================
   LIST RECORDS
====================================================== */
function listRecords() {
  return fileDB.readDB();
}

/* ======================================================
   UPDATE RECORD
====================================================== */
function updateRecord(id, newName, newValue) {
  const data = fileDB.readDB();
  const record = data.find((r) => r.id === id);
  if (!record) return null;

  record.name = newName;
  record.value = newValue;

  fileDB.writeDB(data);
  vaultEvents.emit("recordUpdated", record);
  return record;
}

/* ======================================================
   DELETE
====================================================== */
function deleteRecord(id) {
  let data = fileDB.readDB();
  const record = data.find((r) => r.id === id);
  if (!record) return null;

  data = data.filter((r) => r.id !== id);

  fileDB.writeDB(data);

  createBackup(data); // AUTO BACKUP

  vaultEvents.emit("recordDeleted", record);
  return record;
}

/* ======================================================
   SEARCH (case-insensitive)
====================================================== */
function searchRecords(keyword) {
  keyword = keyword.toLowerCase();
  const data = fileDB.readDB();

  return data.filter(
    (r) =>
      r.name.toLowerCase().includes(keyword) ||
      String(r.id).includes(keyword)
  );
}

/* ======================================================
   SORT
====================================================== */
function sortRecords(field, order) {
  const data = fileDB.readDB();
  let sorted = [...data];

  if (field === "name") {
    sorted.sort((a, b) =>
      order === "asc"
        ? a.name.localeCompare(b.name)
        : b.name.localeCompare(a.name)
    );
  }

  if (field === "date") {
    sorted.sort((a, b) =>
      order === "asc"
        ? new Date(a.created) - new Date(b.created)
        : new Date(b.created) - new Date(a.created)
    );
  }

  return sorted;
}

/* ======================================================
   EXPORT DATA -> export.txt
====================================================== */
function exportData() {
  const data = fileDB.readDB();

  const exportPath = path.join(__dirname, "..", "export.txt");

  const content =
    `==== Vault Export ====\n` +
    `Exported: ${new Date().toISOString()}\n` +
    `Total Records: ${data.length}\n\n` +
    data
      .map(
        (r) =>
          `ID: ${r.id}\nName: ${r.name}\nValue: ${r.value}\nCreated: ${r.created}\n---`
      )
      .join("\n");

  fs.writeFileSync(exportPath, content);

  return exportPath;
}

/* ======================================================
   AUTO BACKUP
====================================================== */
function createBackup(data) {
  const backupDir = path.join(__dirname, "..", "backups");

  if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir);

  const filename = `backup_${new Date()
    .toISOString()
    .replace(/[:]/g, "-")}.json`;

  const filePath = path.join(backupDir, filename);

  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

  console.log(`📦 Backup created: ${filename}`);
}

/* ======================================================
   STATISTICS
====================================================== */
function getStatistics() {
  const data = fileDB.readDB();
  if (data.length === 0) return null;

  const total = data.length;

  const longestNameRec = data.reduce((max, r) =>
    r.name.length > max.name.length ? r : max
  );

  const earliest = data.reduce((min, r) =>
    new Date(r.created) < new Date(min.created) ? r : min
  );

  const latest = data.reduce((max, r) =>
    new Date(r.created) > new Date(max.created) ? r : max
  );

  const stats = {
    totalRecords: total,
    longestName: longestNameRec.name,
    longestNameLength: longestNameRec.name.length,
    earliestRecord: earliest.created,
    latestRecord: latest.created
  };

  return stats;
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

