sap.ui.define([
    "sap/ui/core/mvc/Controller",
    'sap/m/MessageToast',
    'sap/ui/model/json/JSONModel',
    './xlsx/xlsx',
    './xlsx/xlsx.bundle',
    'sap/m/p13n/Engine',
    'sap/m/p13n/MetadataHelper',
    'sap/m/p13n/SelectionController',
    'sap/m/p13n/SortController',
    'sap/m/p13n/GroupController',
    'sap/ui/model/odata/v2/ODataModel',
    'sap/m/MessageItem',
    'sap/m/MessageView',
    "sap/m/MessageBox",
    'sap/m/Dialog',
    'sap/m/Button',
    'sap/m/Bar',
    'sap/m/Title',
    'sap/ui/core/IconPool',
    'sap/ui/core/library',
    'sap/ui/model/Filter',
    './ErrorDialog/main',
],
    /**
     * @param {typeof sap.ui.core.mvc.Controller} Controller
     */
    function (
        Controller,
        MessageToast,
        JSONModel,
        XLSXjs,
        styleXLSXjs,
        Engine,
        MetadataHelper,
        SelectionController,
        SortController,
        GroupController,
        ODataModel,
        MessageItem,
        MessageView,
        MessageBox,
        Dialog,
        Button,
        Bar,
        Title,
        IconPool,
        coreLibrary,
        Filter,
        ErrorDialog
    ) {
        "use strict";

        const SERVICE_ENDPOINT = window.location.origin + "/sap/opu/odata/sap/ZFI_UI_ZUP_FIDOC_O2"

        const UPLOAD_DOC_URL = window.location.origin + "/sap/bc/http/sap/ZFI_API_UPLOAD_FIDOC?sap-client=100";
        const UPLOAD_TABLE_MODEL = "uploadModel"

        const UPLOAD_TABLE_ID = 'tableUpload'
        const POST_BTN_ID = "postButton"
        const CHECK_BTN_ID = "checkButton"
        const TitleLevel = coreLibrary.TitleLevel;

        return Controller.extend("zfipkzuploadfidoc.controller.Main", {
            dataUpload: [],

            onInit() {
                const oModel = new JSONModel({
                    items: [] // Initialize an empty array for your table rows
                });

                this.getView().setModel(oModel, UPLOAD_TABLE_MODEL);

                this._registerForP13n();
                this.TitleLevel = coreLibrary.TitleLevel;
            },

            onExit() {
                this._destroyBusy()
            },

            onDownloadTemplate: function (oEvent) {
                // 1. DEFINITIVE COLUMN LIST
                // This object is the single source of truth
                const columnData = {
                    id_doc: 'ID*\n(STT của c.từ)',
                    documentdate: 'Document Date*\n(Ngày hoá đơn, chứng từ)',
                    postingdate: 'Posting Date*\n(Ngày hạch toán)',
                    documenttype: 'Document Type*\n(Loại c.từ)',
                    companycode: 'Company Code\n(Mã cty 2000)',
                    currency: 'Currency Key*\n(Loại tiền)',
                    exchangerate: 'Exchange rate\n(Tỷ giá)',
                    headertext: 'Header Text\n(Diễn giải chung của c.từ, 25 ký tự)',
                    referencedoc: 'Reference Doc\n(Ký hiệu HĐ.Số HĐ)',
                    headerref1: 'Header Reference key 1',
                    postingkey: 'Posting Key*\n(Mã Nợ/Có)',
                    account: 'Account*\n(Mã NCC/NV/KH/\nTài khoản không đối tượng)',
                    mainassetnumber: 'Main Asset Number',
                    subassetnumber: 'Sub Asset Number',
                    specialglaccount: 'Special GL Indicator',
                    assettransactiontype: 'Asset Transaction Type',
                    amountindoumentcurrency: 'Amount in Document Currency*\n(Số tiền theo c.từ)',
                    amountinlocalcurrency: 'Amount in Local Currency*\n(Số tiền VND)',
                    taxbaseamountdocument: 'Tax Base amount in\nDocument Currency\n(Số tiền trước VAT theo c.từ)',
                    taxbaseamountlocal: 'Tax Base amount in\nLocal Currency\n(Số tiền trước VAT theo VND)',
                    assignment: 'Assignment',
                    costcenter: 'Cost center\n(Phòng ban)',
                    profitcenter: 'Profit Center',
                    assetvaluedate: 'Asset value date\n(Ngày tăng nguyên giá\nTài sản để xác định ngày bắt đầu khấu hao)',
                    itemtext: 'Item Text\n(Diễn giải ngắn của c.từ, 50 ký tự)',
                    overrideglaccount: 'Override GL Account\n(TK thay thế)',
                    taxcode: 'Tax Code\n(Loại thuế suất)',
                    segment: 'Segment',
                    paymentterm: 'Payment term',
                    paymentblock: 'Payment Block',
                    paymentmethod: 'Payment Method',
                    baselinedate: 'Baseline date\n(Ngày bắt đầu tính công nợ)',
                    valuedate: 'Value Date',
                    contractnumber: 'Contract Number',
                    contracttype: 'Contract Type',
                    housebank: 'House bank',
                    bankaccountid: 'Bank Account ID',
                    invoicerefnum: 'Invoice Ref. Number',
                    invoicereffiscalyear: 'Invoice Ref. Fiscal Year',
                    invoicereflineitem: 'Invoice Ref. Line Item',
                    purchasingno: 'Purchasing Doc. No.',
                    purchasingitem: 'Purchasing Doc. Item',
                    saleorder: 'Sales Order Number',
                    saleorderitem: 'Sales Order Item',
                    customer: 'Customer',
                    cusgroup: "Customer Group",
                    division: "Division",
                    distributionchannel: "Distribution Channel",
                    salesoffice: "Sales Office",
                    salesemployee: "Sales Employee",
                    salesgroup: "Sales Group",
                    materialgroup: "Material Group",
                    product: "Product",
                    alternativepayee: 'Alternative Payee\n(Tài khoản hạch toán thay thế)',
                    mst: 'VAT Reg. No.\n(MST của mã vãng lai)',
                    name1: 'Name 1\n(Tên 1 của mã vãng lai)',
                    name2: 'Name 2\n(Tên 2 của mã vãng lai)',
                    name3: 'Name 3\n(Tên 3 của mã vãng lai)',
                    name4: 'Name 4\n(Tên 4 của mã vãng lai)',
                    city: 'City\n(Tỉnh của mã vãng lai)',
                    country: 'Country\n(Quốc gia của mã vãng lai)',
                    ref1: 'Ref1',
                    ref2: 'Ref2',
                    ref3: 'Ref3',
                    nameindividualpayee1: 'Name 1\n(Tên 1 của đối tượng nhận tiền)',
                    nameindividualpayee2: 'Name 2\n(Tên 2 của đối tượng nhận tiền)',
                    nameindividualpayee3: 'Name 3\n(Tên 3 của đối tượng nhận tiền)',
                    nameindividualpayee4: 'Name 4\n(Tên 4 của đối tượng nhận tiền)',
                    mstindividualpayee: 'VAT Reg. No.\n(MST của đối tượng nhận tiền)',
                    cityindividualpayee: 'City\n(Tỉnh của đối tượng nhận tiền)',
                    countryindividualpayee: 'Country\n(Quốc gia của đối tượng nhận tiền)',
                    wbselement: 'WBS Element'
                };

                // 2. STYLES
                const key_style = {
                    fill: { fgColor: { rgb: "EAEAEA" } }, // Gray fill for key row
                    font: { bold: true, sz: 11 },
                    alignment: { horizontal: "center", vertical: "center" },
                    border: { top: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" }, left: { style: "thin" } }
                };
                const label_style = {
                    fill: { fgColor: { rgb: "FFB266" } }, // Orange fill for label row
                    font: { bold: true, sz: 11 },
                    alignment: { horizontal: "center", vertical: "center", wrapText: true },
                    border: { top: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" }, left: { style: "thin" } }
                };

                // 3. PREPARE DATA FOR aoa_to_sheet
                // Row 1: The technical keys
                const headerKeys = Object.keys(columnData);
                // Row 2: The descriptive labels
                const headerLabels = Object.values(columnData);

                // Create an "Array of Arrays" (AOA) with two rows
                const aoa = [headerKeys, headerLabels];

                // 4. SHEET CREATION
                const xlsxData = XLSX.utils.aoa_to_sheet(aoa);
                const spreadsheet = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(spreadsheet, xlsxData, 'Data');

                // 5. DYNAMIC STYLING AND COLUMN/ROW SIZING
                const sheet = spreadsheet.Sheets["Data"];
                const numCols = headerKeys.length;
                const cols = [];

                for (let i = 0; i < numCols; i++) {
                    // Set width for all columns
                    cols.push({ wch: 25 });

                    // Get cell address (e.g., "A", "B")
                    const colLetter = XLSX.utils.encode_col(i);

                    // Get cell objects for both rows
                    const keyCell = sheet[colLetter + "1"];   // Row 1
                    const labelCell = sheet[colLetter + "2"]; // Row 2

                    // Apply styles
                    if (keyCell) {
                        keyCell.s = key_style;
                    }
                    if (labelCell) {
                        labelCell.s = label_style;
                    }
                }

                // Apply all column and row settings at once
                sheet["!cols"] = cols;
                sheet["!rows"] = [
                    { hpx: 20 },  // Row 1 (key) height
                    { hpx: 60 }   // Row 2 (label) height
                ];

                // 6. FILE EXPORT
                XLSX.writeFile(spreadsheet, 'ZUP_NTSF_TEMPLATE.xlsx');
                MessageToast.show("Template File Downloading...");
            },

            onFileChange: async function (oEvent) {
                const oFile = oEvent.getParameter("files")[0];
                const oModel = this.getView().getModel(UPLOAD_TABLE_MODEL);

                // 1. Handle file deselection
                if (!oFile) {
                    this._refreshTable()
                    return; // Exit
                }

                this.dataUpload = [];
                oModel.setProperty("/items", []);

                this._showBusy()

                try {
                    // Step 1: Check if file exists on server
                    await this._checkFileExists(oFile.name);

                    // Step 2: Read file from browser
                    const fileContent = await this._readFile(oFile);

                    // Step 3: Process the file content
                    const workbook = XLSX.read(fileContent, { type: 'binary' });
                    const excelData = XLSX.utils.sheet_to_row_object_array(workbook.Sheets["Data"]);

                    if (excelData.length <= 1) {
                        MessageToast.show("Lỗi dịnh dạng dữ liệu hoặc file rỗng!");
                        this._refreshTable()
                        return;
                    }

                    const result = this._processExcelData(excelData);

                    // Step 4: Handle validation results
                    if (result.errors.length > 0) {
                        // Show error dialog with all validation errors
                        this.byId(POST_BTN_ID).setEnabled(false)
                        this.byId(CHECK_BTN_ID).setEnabled(false)
                        ErrorDialog.handleErrorDialog(result.errors, this);
                    } else {
                        // Success - Set data to model
                        this.dataUpload = result.data; // Save to controller property
                        oModel.setProperty("/items", this.dataUpload);
                        MessageToast.show("Upload Successful");
                        this.byId(POST_BTN_ID).setEnabled(true)
                        this.byId(CHECK_BTN_ID).setEnabled(true)
                    }

                } catch (error) {
                    // This single catch block handles all errors
                    if (error && error.message) {
                        MessageBox.error(error.message); // Show specific error (e.g., "File already exists")
                    } else {
                        console.error("File upload error:", error);
                        MessageToast.show("Upload failed or was cancelled.");
                    }

                    this.byId(POST_BTN_ID).setEnabled(false)
                    this.byId(CHECK_BTN_ID).setEnabled(false)
                } finally {
                    this._closeBusy()
                }
            },

            // onSelection: function (oEvent) {
            //     const oTable = this.byId(UPLOAD_TABLE_ID)
            //     if (oTable) {
            //         const selectedRow = oTable.getSelectedIndices()

            //         if (selectedRow?.length > 0) {
            //             this.byId(POST_BTN_ID).setEnabled(true)
            //         } else {
            //             this.byId(POST_BTN_ID).setEnabled(false)
            //         }
            //     }
            // },

            /**
                     * Event handler for the "Check" button.
                     * @param {sap.ui.base.Event} oEvent The event object
                     */
            onCheck: function (oEvent) {
                // Call the main API function in "test mode"
                this.callApiFiDoc(oEvent, 'X');
            },

            /**
             * Event handler for the "Post" button.
             * @param {sap.ui.base.Event} oEvent The event object
             */
            onPost: function (oEvent) {
                // Call the main API function in "live mode"
                this.callApiFiDoc(oEvent, ' ');
            },

            /**
             * Main function to process and post all documents.
             * Uses async/await to handle batches cleanly.
             * @param {sap.ui.base.Event} oEvent The event object
             * @param {string} sTestMode 'X' for test mode, ' ' for live posting.
             */
            callApiFiDoc: async function (oEvent, sTestMode) {
                this._showBusy();
                try {
                    // 1. Group all flat rows from this.dataUpload into documents by id_doc
                    const groupedDocs = this._groupDataByDocId(this.dataUpload);

                    // 2. Determine if this is an update call
                    const isUpdate = this.isDocumentPosted ? 'X' : '';

                    // 3. Process all documents in batches (e.g., 1000 at a time)
                    // This awaits the completion of ALL batches.
                    const allApiResponses = await this._processDocumentsInBatches(groupedDocs, isUpdate, sTestMode);

                    // 4. Extract results and messages from all responses
                    const allResults = allApiResponses.map(res => res.results).flat();
                    const allMessages = allApiResponses.map(res => res.messages).flat();

                    // 5. Update the client-side model with data from the results (e.g., Accounting Document numbers)
                    this._updateModelData(allResults);

                    // 6. Show the final results dialog to the user
                    this._showResultsDialog(allMessages, sTestMode);

                } catch (error) {
                    // Catch any error from the entire process
                    MessageBox.error(error.message || JSON.stringify(error));
                } finally {
                    // Always close the busy indicator
                    this._closeBusy();

                }
            },

            /**
             * Calls the backend API for a single document.
             * Now uses async/await and returns data instead of having side effects.
             * @param {string} isupdate 'X' if updating.
             * @param {string} testmode 'X' if test mode.
             * @param {object} doc The document payload.
             * @returns {Promise<{results: object[], messages: object[]}>} An object containing API results and formatted messages.
             */
            callAPIForPosting: async function (isupdate, testmode, doc) {
                const requestJSON = JSON.stringify({
                    isupdate: isupdate,
                    testmode: testmode,
                    filename: this.pFileName, // Assumes this.pFileName is set on the controller
                    doc: doc
                });

                try {
                    // Await the $.ajax call directly
                    const response = await $.ajax({
                        url: UPLOAD_DOC_URL, // Assumes UPLOAD_DOC_URL is a global/controller constant
                        type: "POST",
                        contentType: 'application/json',
                        data: requestJSON
                    });

                    const oResponse = JSON.parse(response);

                    // Format messages
                    const messages = oResponse.results.map(value => ({
                        type: value.type,
                        title: value.message,
                        group: `ID Doc ${value.idDoc}`
                    }));

                    // Return both results and messages for the caller to handle
                    return { results: oResponse.results, messages: messages };

                } catch (error) {
                    // Throw the error to be caught by the main callApiFiDoc function
                    console.error("API Call Failed:", error);
                    throw new Error(error.responseText || "An error occurred during the API call.");
                }
            },

            openSetting: function (oEvt) {
                const oTable = this.byId(UPLOAD_TABLE_ID);
                Engine.getInstance().show(oTable, ["Columns", "Sorter"], {
                    contentHeight: "35rem",
                    contentWidth: "32rem",
                    source: oEvt.getSource()
                });
            },

            handleStateChange: function (oEvt) {
                const oTable = this.byId(UPLOAD_TABLE_ID);
                const oState = oEvt.getParameter("state");

                oTable.getColumns().forEach(function (oColumn) {
                    oColumn.setVisible(false);
                });

                oState.Columns.forEach(function (oProp, iIndex) {
                    const oCol = this.byId(oProp.key);
                    oCol.setVisible(true);
                    oTable.removeColumn(oCol);
                    oTable.insertColumn(oCol, iIndex);
                }.bind(this));
            },


            onHistoryTableInit: function (oEvent) {
                const oTable = oEvent.getSource().getTable(); // Get the inner sap.m.Table

                // 1. Attach the press event
                oTable.attachItemPress(this.onHistoryItemPress, this);

                // 2. Make rows show the "Navigation" arrow
                oTable.attachUpdateFinished(this._setNavigationType, this);
            },

            /**
             * Fired when a user clicks on a row in the history table.
             */
            onHistoryItemPress: function (oEvent) {
                // Get the binding context of the clicked item
                const oBindingContext = oEvent.getParameter("listItem").getBindingContext();

                // Get the full path to this OData object (e.g., /UploadHistory(filename=...))
                const sPath = oBindingContext.getPath();

                // For the URL, we must remove the leading '/' and encode the path
                const sEncodedPath = encodeURIComponent(sPath.substring(1));

                // Get the router and navigate to our new "detail" route
                const oRouter = this.getOwnerComponent().getRouter();
                oRouter.navTo("detail", {
                    contextPath: sEncodedPath // Pass the path as a URL parameter
                });
            },

            /**
             * Groups the flat list of items into a Map, keyed by document ID.
             * @param {object[]} aDataUpload The flat data from this.dataUpload
             * @returns {Map<string, object[]>} A Map where the key is id_doc and the value is an array of items.
             */
            _groupDataByDocId: function (aDataUpload) {
                const listDoc = new Map();
                aDataUpload.forEach((item) => {
                    if (!listDoc.has(item.id_doc)) {
                        listDoc.set(item.id_doc, []);
                    }
                    listDoc.get(item.id_doc).push(item);
                });
                return listDoc;
            },

            /**
             * Iterates over the grouped documents and sends them to the API in batches.
             * @param {Map<string, object[]>} groupedDocs The Map of documents.
             * @param {string} isUpdate 'X' if updating, otherwise ''.
             * @param {string} testMode 'X' if test mode, otherwise ' '.
             * @returns {Promise<object[]>} A promise that resolves to an array of all API responses.
             */
            _processDocumentsInBatches: async function (groupedDocs, isUpdate, testMode) {
                const BATCH_SIZE = 1000;
                let allResponses = [];
                let batchPromises = [];

                // Iterate over each document in the Map
                for (const [idDoc, items] of groupedDocs.entries()) {
                    // 1. Build the specific payload for this single document
                    const apiPayload = this._buildApiPayload(idDoc, items);

                    // 2. Add the API call promise to the current batch
                    batchPromises.push(this.callAPIForPosting(isUpdate, testMode, apiPayload));

                    // 3. If the batch is full, execute it
                    if (batchPromises.length >= BATCH_SIZE) {
                        const batchResults = await Promise.all(batchPromises);
                        allResponses.push(...batchResults);
                        batchPromises = []; // Reset for the next batch
                    }
                }

                // 4. Execute the final remaining batch (if any)
                if (batchPromises.length > 0) {
                    const finalBatchResults = await Promise.all(batchPromises);
                    allResponses.push(...finalBatchResults);
                }

                return allResponses;
            },

            /**
             * Updates the main table model with the results from the API (e.g., document numbers).
             * @param {object[]} allResults The flattened array of 'results' from all API calls.
             */
            _updateModelData: function (allResults) {
                // Create a quick lookup map for faster updates
                const resultsById = new Map();
                allResults.forEach(res => {
                    resultsById.set(res.idDoc, res);
                });

                // Update the controller's main data array
                this.dataUpload.forEach(item => {
                    const result = resultsById.get(item.id_doc);
                    if (result) {
                        item.accountingdocument = result.accountingdocument;
                        item.accountingdocument_visible = true;
                    }
                });

                // Refresh the JSON model to update the UI
                const oModel = this.getView().getModel(UPLOAD_TABLE_MODEL); // Assumes UPLOAD_TABLE_MODEL is a constant
                oModel.refresh(true); // Use refresh(true) to force update
            },

            /**
             * Displays the final results dialog with all messages.
             * @param {object[]} allMessages The flattened array of 'messages' from all API calls.
             * @param {string} sTestMode 'X' if it was a test run.
             */
            _showResultsDialog: function (allMessages, sTestMode) {
                // Check if any errors occurred
                let bHasErrors = false;
                for (const msg of allMessages) {
                    if (msg.type === 'Error') {
                        bHasErrors = true;
                        break;
                    }
                }

                // --- Create MessageView ---
                const oMessageTemplate = new MessageItem({
                    type: '{type}',
                    title: '{title}',
                    groupName: '{group}'
                });

                const oMsgModel = new JSONModel();
                oMsgModel.setData(allMessages);
                oMsgModel.setSizeLimit(allMessages.length); // Set size limit

                if (!this.oCallApiMsgView) {
                    this.oCallApiMsgView = new MessageView({
                        showDetailsPageHeader: false,
                        itemSelect: () => {
                            oBackButton.setVisible(true);
                        },
                        items: {
                            path: "/",
                            template: oMessageTemplate
                        },
                        groupItems: true
                    });

                    const oBackButton = new Button({
                        icon: IconPool.getIconURI("nav-back"),
                        visible: false,
                        press: () => {
                            this.oCallApiMsgView.navigateBack();
                            oBackButton.setVisible(false);
                        }
                    });

                    this.oCallApiMsgViewDialog = new Dialog({
                        resizable: true,
                        content: this.oCallApiMsgView,
                        state: 'Information',
                        beginButton: new Button({
                            press: () => {
                                this.oCallApiMsgViewDialog.close();
                            },
                            text: "Close"
                        }),
                        customHeader: new Bar({
                            contentLeft: [oBackButton],
                            contentMiddle: [
                                new Title({
                                    text: "Messages",
                                    level: TitleLevel.H1 // Assumes TitleLevel is defined
                                })
                            ]
                        }),
                        contentHeight: "50%",
                        contentWidth: "50%",
                        verticalScrolling: false
                    });
                }

                // Set the new model data and open the dialog
                this.oCallApiMsgView.setModel(oMsgModel);
                this.oCallApiMsgView.navigateBack();
                this.oCallApiMsgViewDialog.open();

                // --- Update Button State ---
                // Assumes POST_BTN_ID is a defined constant
                const oPostButton = this.byId(POST_BTN_ID);
                if (oPostButton) {
                    if (bHasErrors) {
                        oPostButton.setEnabled(false); // Disable posting if there were errors
                    } else if (sTestMode !== 'X') {
                        oPostButton.setEnabled(false); // Disable after a successful real post
                    } else {
                        oPostButton.setEnabled(true); // Enable after a successful test run
                    }
                }
            },

            /**
             * Builds the specific API payload for one document (header + items).
             * This is the massive mapping logic from deQuy1.
             * @param {string} pIDDoc The document ID.
             * @param {object[]} items The array of line items for this document.
             *@returns {object[]} An array containing the single document payload.
             */
            _buildApiPayload: function (pIDDoc, items) {
                const that = this; // 'that' is needed here for the _checkNull helpers

                // Map all line items
                const item_doc = items.map((item, index) => ({
                    idLine: `${index + 1}`,
                    postingkey: that._checkNullData(item.postingkey),
                    account: that._checkNullData(item.account),
                    mainassetnumber: that._checkNullData(item.mainassetnumber),
                    subassetnumber: item.subassetnumber,
                    specialglaccount: that._checkNullData(item.specialglaccount),
                    assettransactiontype: that._checkNullData(item.assettransactiontype),
                    amountinlocalcurrency: that._checkNullData(item.amountinlocalcurrency),
                    transactioncurrency: that._checkNullData(item.currency),
                    amountindoumentcurrency: that._checkNullNumber(item.amountindoumentcurrency),
                    taxbaseamount: that._checkNullNumber(item.taxbaseamountdocument),
                    assignment: that._checkNullData(item.assignment),
                    costcenter: that._checkNullData(item.costcenter),
                    profitcenter: that._checkNullData(item.profitcenter),
                    assetvaluedate: that._checkNullDate(item.assetvaluedate),
                    itemtext: that._checkNullData(item.itemtext),
                    overrideglaccount: that._checkNullData(item.overrideglaccount),
                    taxcode: that._checkNullData(item.taxcode),
                    segment: that._checkNullData(item.segment),
                    paymentterms: that._checkNullData(item.paymentterm), // Corrected from paymentterms
                    paymentblockreason: that._checkNullData(item.paymentblock), // Corrected from paymentblockreason
                    paymentmethod: that._checkNullData(item.paymentmethod),
                    baselinedate: that._checkNullDate(item.baselinedate),
                    valuedate: that._checkNullDate(item.valuedate),
                    contractnumber: that._checkNullData(item.contractnumber),
                    contracttype: that._checkNullData(item.contracttype),
                    housebank: that._checkNullData(item.housebank),
                    bankaccountid: that._checkNullData(item.bankaccountid),
                    invoicerefnum: that._checkNullData(item.invoicerefnum),
                    invoicereffiscalyear: that._checkNullData(item.invoicereffiscalyear),
                    invoicereflineitem: that._checkNullData(item.invoicereflineitem),
                    purchasingno: that._checkNullData(item.purchasingno),
                    purchasingitem: that._checkNullData(item.purchasingitem),
                    saleorder: that._checkNullData(item.saleorder),
                    saleorderitem: that._checkNullData(item.saleorderitem),
                    ref1: that._checkNullData(item.ref1),
                    ref2: that._checkNullData(item.ref2),
                    ref3: that._checkNullData(item.ref3),
                    name1: that._checkNullData(item.name1),
                    name2: that._checkNullData(item.name2),
                    name3: that._checkNullData(item.name3),
                    name4: that._checkNullData(item.name4),
                    city: that._checkNullData(item.city),
                    country: that._checkNullData(item.country),
                    mst: that._checkNullData(item.mst),
                    customer: that._checkNullData(item.customer),
                    exchangerate: that._checkNullNumber(item.exchangerate),
                    alternativepayee: that._checkNullData(item.alternativepayee),
                    namecus1: that._checkNullData(item.nameindividualpayee1),
                    namecus2: that._checkNullData(item.nameindividualpayee2),
                    namecus3: that._checkNullData(item.nameindividualpayee3),
                    namecus4: that._checkNullData(item.nameindividualpayee4),
                    citycus: that._checkNullData(item.cityindividualpayee),
                    countrycus: that._checkNullData(item.countryindividualpayee),
                    mstcus: that._checkNullData(item.mstindividualpayee),
                    cusgroup: that._checkNullData(item.cusgroup),
                    division: that._checkNullData(item.division),
                    distributionchannel: that._checkNullData(item.distributionchannel),
                    salesoffice: that._checkNullData(item.salesoffice),
                    salesemployee: that._checkNullData(item.salesemployee),
                    salesgroup: that._checkNullData(item.salesgroup),
                    materialgroup: that._checkNullData(item.materialgroup),
                    product: that._checkNullData(item.product),
                    wbselement: that._checkNullData(item.wbselement),
                    localtaxbaseamount: that._checkNullNumber(item.taxbaseamountlocal), // <-- ADD THIS LINE
                    assignment: that._checkNullData(item.assignment),
                }));

                // Get header data from the first item
                const header = items[0];

                // Build the final document structure
                const doc = [{
                    filename: that.pFileName, // Assumes this.pFileName is set
                    idDoc: pIDDoc,
                    companycode: header.companycode,
                    documentdate: that._checkNullDate(header.documentdate),
                    postingdate: that._checkNullDate(header.postingdate),
                    documenttype: header.documenttype,
                    currency: header.currency,
                    headertext: header.headertext,
                    referencedoc: header.referencedoc,
                    headerref1: header.headerref1,
                    negativeposting: header.negativeposting,
                    toItem: item_doc // Attach all line items
                }];

                return doc;
            },

            /**
      * Checks OData service to see if a file with this name already exists.
      * @param {string} sFileName - The name of the file to check.
      * @returns {Promise<void>} Resolves if file is new, rejects if it exists or an error occurs.
      */
            _checkFileExists: function (sFileName) {
                const oModelUploadDoc = new ODataModel(SERVICE_ENDPOINT, { json: true });
                const oFilter = new Filter("filename", "EQ", sFileName);

                return new Promise((resolve, reject) => {
                    oModelUploadDoc.read("/UploadHistory", {
                        filters: [oFilter],
                        success: function (oData) {
                            if (oData.results && oData.results.length !== 0) {
                                // REJECT: File already exists
                                reject(new Error(`File ${sFileName} đã được post, vui lòng chọn File khác!`));
                            } else {
                                // RESOLVE: File is new
                                resolve();
                            }
                        },
                        error: function (error) {
                            // REJECT: OData service error
                            console.error("OData read error:", error);
                            reject(new Error("Error checking file history. Please try again."));
                        }
                    });
                });
            },

            /**
             * Reads the content of a file from the browser.
             * @param {File} oFile - The file object from the FileUploader.
             * @returns {Promise<string>} A promise that resolves with the binary string content of the file.
             */
            _readFile: function (oFile) {
                return new Promise((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        resolve(e.currentTarget.result);
                    };
                    reader.onerror = (err) => {
                        reject(err);
                    };
                    reader.readAsBinaryString(oFile); // Use readAsBinaryString for 'binary' type in XLSX
                });
            },

            /**
             * Processes the raw JSON data from the Excel file.
             * Applies business logic, validation, and transformations.
             * @param {object[]} excelData - The array of objects from sheet_to_row_object_array.
             * @returns {{data: object[], errors: object[]}} An object containing the processed data and any errors.
             */
            _processExcelData: function (excelData) {
                let processedData = [];
                let errorMessages = [];

                delete excelData[0];

                const iStartRow = 3; // Excel data starts on Row 3

                excelData.forEach((row, index) => {
                    if (!row) return; // Skip empty rows that might have been created by 'delete'

                    let currentRowNumber = iStartRow + index;
                    let value = { ...row }; // Clone to avoid modifying the original data

                    if (value.currency === 'VND') {
                        if (value.amountinlocalcurrency !== value.amountindoumentcurrency) {
                            errorMessages.push({
                                type: 'Error',
                                title: `Dòng ${currentRowNumber}: Lỗi Amount`,
                                description: 'Với currency VND, Amount in Doc Cur và Amount in Local Cur phải bằng nhau.',
                                subtitle: `Dòng ${currentRowNumber}`
                            });
                        }
                    } else {
                        // Handle non-VND currency
                        if (value.exchangerate) {
                            // Clean up exchange rate format (e.g., "1.234,56" -> 1234.56)
                            let sRate = String(value.exchangerate).replace(/\./g, ""); // Remove thousand separators
                            sRate = sRate.replace(",", "."); // Replace decimal comma with dot
                            value.exchangerate = parseFloat(sRate);
                        }

                        // Calculate missing values if possible
                        if (value.exchangerate) {
                            if (!value.amountinlocalcurrency) {
                                value.amountinlocalcurrency = Math.round(value.amountindoumentcurrency * value.exchangerate);
                            }
                            if (!value.taxbaseamountlocal) {
                                value.taxbaseamountlocal = Math.round(value.taxbaseamountdocument * value.exchangerate);
                            }
                        }
                    }

                    processedData.push({ ...value, stt: currentRowNumber }); // Add 'stt' for row number
                });

                return { data: processedData, errors: errorMessages };
            },

            _showBusy: function () {
                const oBusyDialog = this.byId('idBusyDialog')
                oBusyDialog.open()
            },

            _closeBusy: function () {
                const oBusyDialog = this.byId('idBusyDialog')
                oBusyDialog.close()
            },

            _destroyBusy: function () {
                const oBusyDialog = this.byId('idBusyDialog')
                oBusyDialog.close()
                oBusyDialog.destroy()
            },

            _refreshTable: function () {
                const oModel = this.getView().getModel(UPLOAD_TABLE_MODEL);
                this.dataUpload = []; // Clear controller property
                oModel.setProperty("/items", []); // Clear model
                this.byId(POST_BTN_ID).setEnabled(false)
                this.byId(CHECK_BTN_ID).setEnabled(false)

                const oUploader = this.byId('fileUploader')
                oUploader?.clear()
            },

            _checkNullDate: function (str) {
                if (!str || str.length !== 10) {
                    return ''
                }
                else {
                    return `${str.substring(6)}${str.substring(3, 5)}${str.substring(0, 2)}`
                }
            },

            _checkNullData: function (str) {
                if (!str) {
                    return ''
                }
                else {
                    return `${str}`
                }
            },

            _checkNullNumber: function (str) {
                if (!str || str === '') {
                    return '0'
                }
                else {
                    return `${str}`
                }
            },

            _registerForP13n: function () {
                const oTable = this.byId(UPLOAD_TABLE_ID);
                this.oMetadataHelper = new MetadataHelper([
                    { key: "id_doc", label: "ID Doc", path: "id_doc" },
                    { key: "documentdate", label: "Document Date", path: "documentdate" },
                    { key: "postingdate", label: "Posting Date", path: "postingdate" },
                    { key: "documenttype", label: "Document Type", path: "documenttype" },
                    { key: "companycode", label: "Company Code", path: "companycode" },
                    { key: "currency", label: "Currency", path: "currency" },
                    { key: "exchangerate", label: "Exchange Rate", path: "exchangerate" },
                    { key: "headertext", label: "Header Text", path: "headertext" },
                    { key: "referencedoc", label: "Reference Document", path: "referencedoc" },
                    { key: "headerref1", label: "Header Reference 1", path: "headerref1" },
                    { key: "postingkey", label: "Posting Key", path: "postingkey" },
                    { key: "account", label: "Account", path: "account" },
                    { key: "mainassetnumber", label: "Main Asset Number", path: "mainassetnumber" },
                    { key: "subassetnumber", label: "Sub Asset Number", path: "subassetnumber" },
                    { key: "specialglaccount", label: "Special GL Account", path: "specialglaccount" },
                    { key: "assettransactiontype", label: "Asset TrnsType", path: "assettransactiontype" },
                    { key: "amountindoumentcurrency", label: "Amount in Doc Cur", path: "amountindoumentcurrency" },
                    { key: "amountinlocalcurrency", label: "Amount in Local Cur", path: "amountinlocalcurrency" },
                    { key: "taxbaseamountdocument", label: "Tax Base Amt", path: "taxbaseamountdocument" },
                    { key: "taxbaseamountlocal", label: "Local Tax Base Amt", path: "taxbaseamountlocal" },
                    { key: "assignment", label: "Assignment", path: "assignment" },
                    { key: "costcenter", label: "Cost Center", path: "costcenter" },
                    { key: "profitcenter", label: "Profit Center", path: "profitcenter" },
                    { key: "assetvaluedate", label: "Asset Value Date", path: "assetvaluedate" },
                    { key: "itemtext", label: "Item Text", path: "itemtext" },
                    { key: "overrideglaccount", label: "Override GL Account", path: "overrideglaccount" },
                    { key: "taxcode", label: "Tax Code", path: "taxcode" },
                    { key: "segment", label: "Segment", path: "segment" },
                    { key: "paymentterm", label: "Payment Term", path: "paymentterm" },
                    { key: "paymentblock", label: "Payment Block", path: "paymentblock" },
                    { key: "paymentmethod", label: "Payment Method", path: "paymentmethod" },
                    { key: "baselinedate", label: "Baseline Date", path: "baselinedate" },
                    { key: "valuedate", label: "Value Date", path: "valuedate" },
                    { key: "contractnumber", label: "Contract Number", path: "contractnumber" },
                    { key: "contracttype", label: "Contract Type", path: "contracttype" },
                    { key: "housebank", label: "House Bank", path: "housebank" },
                    { key: "bankaccountid", label: "Bank Account ID", path: "bankaccountid" },
                    { key: "invoicerefnum", label: "Invoice Reference Number", path: "invoicerefnum" },
                    { key: "invoicereffiscalyear", label: "Invoice Reference Fiscal Year", path: "invoicereffiscalyear" },
                    { key: "invoicereflineitem", label: "Invoice Reference Line Item", path: "invoicereflineitem" },
                    { key: "purchasingno", label: "Purchasing Order", path: "purchasingno" },
                    { key: "purchasingitem", label: "Purchasing Item", path: "purchasingitem" },
                    { key: "saleorder", label: "Sales Order", path: "saleorder" },
                    { key: "saleorderitem", label: "Sales Order Item", path: "saleorderitem" },
                    { key: "customer", label: "Customer", path: "customer" },
                    { key: "cusgroup", label: "Customer Group", path: "cusgroup" },
                    { key: "division", label: "Division", path: "division" },
                    { key: "distributionchannel", label: "Distribution Channel", path: "distributionchannel" },
                    { key: "salesoffice", label: "Sales Office", path: "salesoffice" },
                    { key: "salesemployee", label: "Sales Employee", path: "salesemployee" },
                    { key: "salesgroup", label: "Sales Group", path: "salesgroup" },
                    { key: "materialgroup", label: "Material Group", path: "materialgroup" },
                    { key: "product", label: "Product", path: "product" },
                    { key: "alternativepayee", label: "Alternative Payee", path: "alternativepayee" },
                    { key: "mst", label: "MST", path: "mst" },
                    { key: "name1", label: "Name 1", path: "name1" },
                    { key: "name2", label: "Name 2", path: "name2" },
                    { key: "name3", label: "Name 3", path: "name3" },
                    { key: "name4", label: "Name 4", path: "name4" },
                    { key: "city", label: "City", path: "city" },
                    { key: "country", label: "Country", path: "country" },
                    { key: "ref1", label: "Ref 1", path: "ref1" },
                    { key: "ref2", label: "Ref 2", path: "ref2" },
                    { key: "ref3", label: "Ref 3", path: "ref3" },
                    { key: "nameindividualpayee1", label: "Individual Payee Name 1", path: "nameindividualpayee1" },
                    { key: "nameindividualpayee2", label: "Individual Payee Name 2", path: "nameindividualpayee2" },
                    { key: "nameindividualpayee3", label: "Individual Payee Name 3", path: "nameindividualpayee3" },
                    { key: "nameindividualpayee4", label: "Individual Payee Name 4", path: "nameindividualpayee4" },
                    { key: "mstindividualpayee", label: "Individual Payee MST", path: "mstindividualpayee" },
                    { key: "cityindividualpayee", label: "Individual Payee City", path: "cityindividualpayee" },
                    { key: "countryindividualpayee", label: "Individual Payee Country", path: "countryindividualpayee" },
                    { key: "wbselement", label: "WBS Element", path: "wbselement" }
                ]);
                Engine.getInstance().register(oTable, {
                    helper: this.oMetadataHelper,
                    controller: {
                        Columns: new SelectionController({
                            targetAggregation: "columns",
                            control: oTable
                        }),
                        Sorter: new SortController({
                            control: oTable
                        }),
                        Groups: new GroupController({
                            control: oTable
                        })
                    }
                });

                Engine.getInstance().attachStateChange(this.handleStateChange.bind(this));
            },

            /**
 * Helper function to set the row type to "Navigation"
 */
            _setNavigationType: function (oEvent) {
                const oTable = oEvent.getSource(); // The event source is the sap.m.Table
                const aItems = oTable.getItems();

                aItems.forEach(function (oItem) {
                    oItem.setType("Navigation");
                });
            }
        });
    });