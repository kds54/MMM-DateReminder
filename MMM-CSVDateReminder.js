/* Magic Mirror
 * Module: MMM-CSVDateReminder
 *
 * A module to display reminders based on dates in a CSV file
 */

Module.register("MMM-CSVDateReminder", {
    // Default module config
    defaults: {
        csvFile: "modules/MMM-CSVDateReminder/dates.csv", // Path to CSV file
        todayMessage: "Recycle today",
        tomorrowMessage: "Recycle tomorrow",
        updateInterval: 60000, // Check every minute
        dateFormat: "YYYY-MM-DD", // Expected date format in CSV
        dateColumn: 0, // Which column contains the date (0-indexed)
        hasHeader: false // Whether CSV has a header row
    },

    // Define required scripts
    getScripts: function() {
        return ["moment.js"];
    },

    // Define required styles
    getStyles: function() {
        return ["MMM-CSVDateReminder.css"];
    },

    start: function() {
        Log.info("Starting module: " + this.name);
        this.currentMessage = "";
        this.loaded = false;
        this.csvData = [];
        
        // Start the update cycle
        this.scheduleUpdate();
        this.updateDom();
    },

    // Schedule the next update
    scheduleUpdate: function() {
        var self = this;
        setInterval(function() {
            self.readCSVFile();
        }, this.config.updateInterval);
        
        // Read CSV file immediately on start
        this.readCSVFile();
    },

    // Read and parse the CSV file
    readCSVFile: function() {
        var self = this;
        
        // Send request to node_helper to read CSV file
        this.sendSocketNotification("READ_CSV", {
            file: this.config.csvFile,
            hasHeader: this.config.hasHeader,
            dateColumn: this.config.dateColumn
        });
    },

    // Process the CSV data and determine message to display
    processCSVData: function(data) {
        var today = moment().format(this.config.dateFormat);
        var tomorrow = moment().add(1, 'day').format(this.config.dateFormat);
        var message = "";

        for (var i = 0; i < data.length; i++) {
            var dateStr = data[i][this.config.dateColumn];
            if (!dateStr) continue;
            
            // Clean and format the date string
            dateStr = dateStr.trim();
            
            if (dateStr === today) {
                message = this.config.todayMessage;
                break;
            } else if (dateStr === tomorrow) {
                message = this.config.tomorrowMessage;
                break;
            }
        }

        // Only update DOM if message changed
        if (this.currentMessage !== message) {
            this.currentMessage = message;
            this.loaded = true;
            this.updateDom();
        }
    },

    // Handle notifications from node_helper
    socketNotificationReceived: function(notification, payload) {
        if (notification === "CSV_DATA") {
            this.processCSVData(payload);
        } else if (notification === "CSV_ERROR") {
            Log.error("CSV Error: " + payload);
            this.currentMessage = "";
            this.updateDom();
        }
    },

    // Generate the DOM content
    getDom: function() {
        var wrapper = document.createElement("div");
        wrapper.className = "csv-reminder-wrapper";

        if (!this.loaded) {
            //wrapper.innerHTML = "Loading...";
            return wrapper;
        }

        if (this.currentMessage) {
            var messageElement = document.createElement("div");
            messageElement.className = "csv-reminder-message";
            messageElement.innerHTML = this.currentMessage;
            wrapper.appendChild(messageElement);
        }

        return wrapper;
    }
});
