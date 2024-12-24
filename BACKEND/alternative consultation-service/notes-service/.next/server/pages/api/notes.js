"use strict";
/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
(() => {
var exports = {};
exports.id = "pages/api/notes";
exports.ids = ["pages/api/notes"];
exports.modules = {

/***/ "mongodb":
/*!**************************!*\
  !*** external "mongodb" ***!
  \**************************/
/***/ ((module) => {

module.exports = require("mongodb");

/***/ }),

/***/ "(api)/./src/pages/api/notes.js":
/*!********************************!*\
  !*** ./src/pages/api/notes.js ***!
  \********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (/* binding */ handler)\n/* harmony export */ });\n/* harmony import */ var _utils_mongo__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../utils/mongo */ \"(api)/./src/utils/mongo.js\");\n\nasync function handler(req, res) {\n    if (req.method === \"GET\") {\n        try {\n            // Connect to the MongoDB database\n            const db = await (0,_utils_mongo__WEBPACK_IMPORTED_MODULE_0__[\"default\"])();\n            // Fetch all the notes from the 'notes' collection\n            const collection = db.collection(\"notes2\");\n            const notes = (await collection.find({}).toArray()).reverse();\n            res.status(200).json(notes);\n        } catch (error) {\n            console.error(\"Error fetching notes:\", error);\n            res.status(500).json({\n                error: \"Failed to fetch notes\"\n            });\n        }\n    } else {\n        res.status(405).json({\n            error: \"Method not allowed\"\n        });\n    }\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaSkvLi9zcmMvcGFnZXMvYXBpL25vdGVzLmpzLmpzIiwibWFwcGluZ3MiOiI7Ozs7O0FBQWtEO0FBRW5DLGVBQWVDLFFBQVFDLEdBQUcsRUFBRUMsR0FBRztJQUM1QyxJQUFJRCxJQUFJRSxXQUFXLE9BQU87UUFDeEIsSUFBSTtZQUNGLGtDQUFrQztZQUNsQyxNQUFNQyxLQUFLLE1BQU1MLHdEQUFpQkE7WUFFbEMsa0RBQWtEO1lBQ2xELE1BQU1NLGFBQWFELEdBQUdDLFdBQVc7WUFDakMsTUFBTUMsUUFBUSxDQUFDLE1BQU1ELFdBQVdFLEtBQUssQ0FBQyxHQUFHQyxTQUFRLEVBQUdDO1lBRXBEUCxJQUFJUSxPQUFPLEtBQUtDLEtBQUtMO1FBQ3ZCLEVBQUUsT0FBT00sT0FBTztZQUNkQyxRQUFRRCxNQUFNLHlCQUF5QkE7WUFDdkNWLElBQUlRLE9BQU8sS0FBS0MsS0FBSztnQkFBRUMsT0FBTztZQUF3QjtRQUN4RDtJQUNGLE9BQU87UUFDTFYsSUFBSVEsT0FBTyxLQUFLQyxLQUFLO1lBQUVDLE9BQU87UUFBcUI7SUFDckQ7QUFDRiIsInNvdXJjZXMiOlsid2VicGFjazovL29mZmxpbmUtbm90ZXMvLi9zcmMvcGFnZXMvYXBpL25vdGVzLmpzP2QzMzAiXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IGNvbm5lY3RUb0RhdGFiYXNlIGZyb20gJy4uLy4uL3V0aWxzL21vbmdvJztcblxuZXhwb3J0IGRlZmF1bHQgYXN5bmMgZnVuY3Rpb24gaGFuZGxlcihyZXEsIHJlcykge1xuICBpZiAocmVxLm1ldGhvZCA9PT0gJ0dFVCcpIHtcbiAgICB0cnkge1xuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgTW9uZ29EQiBkYXRhYmFzZVxuICAgICAgY29uc3QgZGIgPSBhd2FpdCBjb25uZWN0VG9EYXRhYmFzZSgpO1xuXG4gICAgICAvLyBGZXRjaCBhbGwgdGhlIG5vdGVzIGZyb20gdGhlICdub3RlcycgY29sbGVjdGlvblxuICAgICAgY29uc3QgY29sbGVjdGlvbiA9IGRiLmNvbGxlY3Rpb24oJ25vdGVzMicpXG4gICAgICBjb25zdCBub3RlcyA9IChhd2FpdCBjb2xsZWN0aW9uLmZpbmQoe30pLnRvQXJyYXkoKSkucmV2ZXJzZSgpO1xuXG4gICAgICByZXMuc3RhdHVzKDIwMCkuanNvbihub3Rlcyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0Vycm9yIGZldGNoaW5nIG5vdGVzOicsIGVycm9yKTtcbiAgICAgIHJlcy5zdGF0dXMoNTAwKS5qc29uKHsgZXJyb3I6ICdGYWlsZWQgdG8gZmV0Y2ggbm90ZXMnIH0pO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICByZXMuc3RhdHVzKDQwNSkuanNvbih7IGVycm9yOiAnTWV0aG9kIG5vdCBhbGxvd2VkJyB9KTtcbiAgfVxufSJdLCJuYW1lcyI6WyJjb25uZWN0VG9EYXRhYmFzZSIsImhhbmRsZXIiLCJyZXEiLCJyZXMiLCJtZXRob2QiLCJkYiIsImNvbGxlY3Rpb24iLCJub3RlcyIsImZpbmQiLCJ0b0FycmF5IiwicmV2ZXJzZSIsInN0YXR1cyIsImpzb24iLCJlcnJvciIsImNvbnNvbGUiXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///(api)/./src/pages/api/notes.js\n");

/***/ }),

/***/ "(api)/./src/utils/mongo.js":
/*!****************************!*\
  !*** ./src/utils/mongo.js ***!
  \****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__)\n/* harmony export */ });\n/* harmony import */ var mongodb__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! mongodb */ \"mongodb\");\n/* harmony import */ var mongodb__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(mongodb__WEBPACK_IMPORTED_MODULE_0__);\n\nconst uri = process.env.MONGODB_URI;\nconst dbName = \"offline-notes-db\";\nlet client = null;\nasync function connectToDatabase() {\n    if (client && client.topology && client.topology.isConnected()) {\n        console.log(\"Using existing MongoDB connection\");\n        return client.db(dbName);\n    }\n    try {\n        client = new mongodb__WEBPACK_IMPORTED_MODULE_0__.MongoClient(uri, {\n            useNewUrlParser: true,\n            useUnifiedTopology: true\n        });\n        await client.connect();\n        console.log(\"Connected to MongoDB\");\n        return client.db(dbName);\n    } catch (error) {\n        console.error(\"Error connecting to MongoDB:\", error);\n        throw new Error(\"Failed to connect to the database\");\n    }\n}\n/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (connectToDatabase);\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaSkvLi9zcmMvdXRpbHMvbW9uZ28uanMuanMiLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQXNDO0FBRXRDLE1BQU1DLE1BQU1DLFFBQVFDLElBQUlDO0FBQ3hCLE1BQU1DLFNBQVM7QUFFZixJQUFJQyxTQUFTO0FBRWIsZUFBZUM7SUFDYixJQUFJRCxVQUFVQSxPQUFPRSxZQUFZRixPQUFPRSxTQUFTQyxlQUFlO1FBQzlEQyxRQUFRQyxJQUFJO1FBQ1osT0FBT0wsT0FBT00sR0FBR1A7SUFDbkI7SUFFQSxJQUFJO1FBQ0ZDLFNBQVMsSUFBSU4sZ0RBQVdBLENBQUNDLEtBQUs7WUFBRVksaUJBQWlCO1lBQU1DLG9CQUFvQjtRQUFLO1FBQ2hGLE1BQU1SLE9BQU9TO1FBQ2JMLFFBQVFDLElBQUk7UUFDWixPQUFPTCxPQUFPTSxHQUFHUDtJQUNuQixFQUFFLE9BQU9XLE9BQU87UUFDZE4sUUFBUU0sTUFBTSxnQ0FBZ0NBO1FBQzlDLE1BQU0sSUFBSUMsTUFBTTtJQUNsQjtBQUNGO0FBRUEsaUVBQWVWLGlCQUFpQkEsRUFBQyIsInNvdXJjZXMiOlsid2VicGFjazovL29mZmxpbmUtbm90ZXMvLi9zcmMvdXRpbHMvbW9uZ28uanM/OWE1NyJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBNb25nb0NsaWVudCB9IGZyb20gJ21vbmdvZGInO1xuXG5jb25zdCB1cmkgPSBwcm9jZXNzLmVudi5NT05HT0RCX1VSSTtcbmNvbnN0IGRiTmFtZSA9ICdvZmZsaW5lLW5vdGVzLWRiJztcblxubGV0IGNsaWVudCA9IG51bGw7XG5cbmFzeW5jIGZ1bmN0aW9uIGNvbm5lY3RUb0RhdGFiYXNlKCkge1xuICBpZiAoY2xpZW50ICYmIGNsaWVudC50b3BvbG9neSAmJiBjbGllbnQudG9wb2xvZ3kuaXNDb25uZWN0ZWQoKSkge1xuICAgIGNvbnNvbGUubG9nKCdVc2luZyBleGlzdGluZyBNb25nb0RCIGNvbm5lY3Rpb24nKTtcbiAgICByZXR1cm4gY2xpZW50LmRiKGRiTmFtZSk7XG4gIH1cblxuICB0cnkge1xuICAgIGNsaWVudCA9IG5ldyBNb25nb0NsaWVudCh1cmksIHsgdXNlTmV3VXJsUGFyc2VyOiB0cnVlLCB1c2VVbmlmaWVkVG9wb2xvZ3k6IHRydWUgfSk7XG4gICAgYXdhaXQgY2xpZW50LmNvbm5lY3QoKTtcbiAgICBjb25zb2xlLmxvZygnQ29ubmVjdGVkIHRvIE1vbmdvREInKTtcbiAgICByZXR1cm4gY2xpZW50LmRiKGRiTmFtZSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgY29uc29sZS5lcnJvcignRXJyb3IgY29ubmVjdGluZyB0byBNb25nb0RCOicsIGVycm9yKTtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ0ZhaWxlZCB0byBjb25uZWN0IHRvIHRoZSBkYXRhYmFzZScpO1xuICB9XG59XG5cbmV4cG9ydCBkZWZhdWx0IGNvbm5lY3RUb0RhdGFiYXNlOyJdLCJuYW1lcyI6WyJNb25nb0NsaWVudCIsInVyaSIsInByb2Nlc3MiLCJlbnYiLCJNT05HT0RCX1VSSSIsImRiTmFtZSIsImNsaWVudCIsImNvbm5lY3RUb0RhdGFiYXNlIiwidG9wb2xvZ3kiLCJpc0Nvbm5lY3RlZCIsImNvbnNvbGUiLCJsb2ciLCJkYiIsInVzZU5ld1VybFBhcnNlciIsInVzZVVuaWZpZWRUb3BvbG9neSIsImNvbm5lY3QiLCJlcnJvciIsIkVycm9yIl0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(api)/./src/utils/mongo.js\n");

/***/ })

};
;

// load runtime
var __webpack_require__ = require("../../webpack-api-runtime.js");
__webpack_require__.C(exports);
var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
var __webpack_exports__ = (__webpack_exec__("(api)/./src/pages/api/notes.js"));
module.exports = __webpack_exports__;

})();