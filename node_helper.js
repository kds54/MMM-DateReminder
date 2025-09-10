// Node Helper - Save as node_helper.js in the module directory
var NodeHelper = require("node_helper");
var fs = require("fs");

module.exports = NodeHelper.create({
    start: function() {
        console.log("Starting node helper for: " + this.name);
    },

    socketNotificationReceived: function(notification, payload) {
        if (notification === "READ_CSV") {
            this.readCSVFile(payload);
        }
    },

    readCSVFile: function(config) {
        var self = this;
        
        try {
            fs.readFile(config.file, "utf8", function(err, data) {
                if (err) {
                    console.error("Error reading CSV file:", err);
                    self.sendSocketNotification("CSV_ERROR", "Could not read file: " + config.file);
                    return;
                }

                try {
                    var csvData = self.parseCSV(data, config.hasHeader);
                    self.sendSocketNotification("CSV_DATA", csvData);
                } catch (parseError) {
                    console.error("Error parsing CSV:", parseError);
                    self.sendSocketNotification("CSV_ERROR", "Error parsing CSV file");
                }
            });
        } catch (error) {
            console.error("Error accessing CSV file:", error);
            self.sendSocketNotification("CSV_ERROR", "Error accessing file");
        }
    },

    parseCSV: function(csvText, hasHeader) {
        var lines = csvText.split("\n");
        var result = [];
        
        // Skip header if present
        var startIndex = hasHeader ? 1 : 0;
        
        for (var i = startIndex; i < lines.length; i++) {
            var line = lines[i].trim();
            if (line) {
                // Simple CSV parsing - split by comma and remove quotes
                var columns = line.split(",").map(function(col) {
                    return col.replace(/"/g, "").trim();
                });
                result.push(columns);
            }
        }
        
        return result;
    }
});
