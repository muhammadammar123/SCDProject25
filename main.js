const readline = require("readline");
const db = require("./db"); // db/index.js now uses MongoDB
require("./events/logger"); // Event logger

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function questionAsync(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function menu() {
  console.log(`
===== NodeVault =====
1. Add Record
2. List Records
3. Update Record
4. Delete Record
5. Search Records
6. Sort Records
7. Export Data
8. View Vault Statistics
9. Exit
=====================
`);

  const ans = await questionAsync("Choose option: ");

  switch (ans.trim()) {
    case "1": {
      const name = await questionAsync("Enter name: ");
      const value = await questionAsync("Enter value: ");
      const record = await db.addRecord({ name, value });
      console.log("✅ Record added successfully!", record);
      break;
    }

    case "2": {
      const records = await db.listRecords();
      if (!records.length) console.log("No records found.");
      else
        records.forEach((r) =>
          console.log(
            `ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${r.created}`
          )
        );
      break;
    }

    case "3": {
      const id = await questionAsync("Enter record ID to update: ");
      const name = await questionAsync("New name: ");
      const value = await questionAsync("New value: ");
      const updated = await db.updateRecord(id, name, value);
      console.log(updated ? "✅ Record updated!" : "❌ Record not found.");
      break;
    }

    case "4": {
      const id = await questionAsync("Enter record ID to delete: ");
      const deleted = await db.deleteRecord(id);
      console.log(deleted ? "🗑️ Record deleted!" : "❌ Record not found.");
      break;
    }

    case "5": {
      const keyword = await questionAsync("Enter search keyword: ");
      const results = await db.searchRecords(keyword);
      if (!results.length) console.log("No records found.");
      else {
        console.log(`Found ${results.length} record(s):`);
        results.forEach((r) =>
          console.log(
            `ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${r.created}`
          )
        );
      }
      break;
    }

    case "6": {
      const field = await questionAsync("Sort by (name/date): ");
      const order = await questionAsync("Order (asc/desc): ");
      const sorted = await db.sortRecords(field.toLowerCase(), order.toLowerCase());
      if (!sorted) {
        console.log("❌ Invalid sort option.");
        break;
      }
      console.log("\nSorted Records:");
      sorted.forEach((r) =>
        console.log(
          `ID: ${r.id} | Name: ${r.name} | Value: ${r.value} | Created: ${r.created}`
        )
      );
      break;
    }

    case "7": {
      const exportPath = await db.exportData();
      console.log(`📤 Data exported successfully to: ${exportPath}`);
      break;
    }

    case "8": {
      const stats = await db.getStatistics();
      if (!stats) {
        console.log("No records found.");
        break;
      }
      console.log(`
Vault Statistics:
--------------------------
Total Records: ${stats.totalRecords}
Longest Name: ${stats.longestName} (${stats.longestNameLength} characters)
Earliest Record: ${stats.earliestRecord}
Latest Record: ${stats.latestRecord}
`);
      break;
    }

    case "9":
      console.log("👋 Exiting NodeVault...");
      rl.close();
      return;

    default:
      console.log("Invalid option.");
  }

  menu(); // loop
}

menu();

