sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/routing/History"
], function (Controller, History) {
    "use strict";

    return Controller.extend("zfipkzuploadfidoc.controller.Detail", {

        onInit: function () {
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("detail").attachPatternMatched(this._onObjectMatched, this);
        },

        _onObjectMatched: function (oEvent) {
            // Get the encoded path from the URL
            var sContextPath = oEvent.getParameter("arguments").contextPath;

            // Decode it and add the leading '/'
            var sObjectPath = "/" + decodeURIComponent(sContextPath);

            // Bind the entire view to this path (e.g., /UploadHistory(filename=...))
            this.getView().bindElement({
                path: sObjectPath
            });

            // The SmartTable's relative 'tableBindingPath="_Item"'
            // will now resolve to /UploadHistory(...)/_Item
            this.byId("smartTableItems").rebindTable();
        },

        onNavBack: function () {
            var oHistory = History.getInstance();
            var sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                var oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("main", {}, true); // Go back to the main page
            }
        }
    });
});