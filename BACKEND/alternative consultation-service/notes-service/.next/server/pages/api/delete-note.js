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
exports.id = "pages/api/delete-note";
exports.ids = ["pages/api/delete-note"];
exports.modules = {

/***/ "mongodb":
/*!**************************!*\
  !*** external "mongodb" ***!
  \**************************/
/***/ ((module) => {

module.exports = require("mongodb");

/***/ }),

/***/ "pusher":
/*!*************************!*\
  !*** external "pusher" ***!
  \*************************/
/***/ ((module) => {

module.exports = require("pusher");

/***/ }),

/***/ "pusher-js":
/*!****************************!*\
  !*** external "pusher-js" ***!
  \****************************/
/***/ ((module) => {

module.exports = require("pusher-js");

/***/ }),

/***/ "(api)/./src/pages/api/delete-note.js":
/*!**************************************!*\
  !*** ./src/pages/api/delete-note.js ***!
  \**************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (/* binding */ handler)\n/* harmony export */ });\n/* harmony import */ var _utils_mongo__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../utils/mongo */ \"(api)/./src/utils/mongo.js\");\n/* harmony import */ var _utils_pusher__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../utils/pusher */ \"(api)/./src/utils/pusher.ts\");\n/* harmony import */ var mongodb__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! mongodb */ \"mongodb\");\n/* harmony import */ var mongodb__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(mongodb__WEBPACK_IMPORTED_MODULE_2__);\n\n\n\nasync function handler(req, res) {\n    if (req.method === \"DELETE\") {\n        try {\n            const { id  } = req.query;\n            // Connect to the MongoDB database\n            const db = await (0,_utils_mongo__WEBPACK_IMPORTED_MODULE_0__[\"default\"])();\n            // Delete the note from the database\n            const collection = db.collection(\"notes2\");\n            const noteId = new mongodb__WEBPACK_IMPORTED_MODULE_2__.ObjectId(id);\n            const result = await collection.deleteOne({\n                \"_id\": noteId\n            });\n            if (result.deletedCount === 1) {\n                // Trigger the 'note-deleted' event on the 'notes' channel\n                const pusherServer = (0,_utils_pusher__WEBPACK_IMPORTED_MODULE_1__.getPusherServer)();\n                await pusherServer.trigger(\"notes2\", \"note-deleted\", noteId);\n                res.status(200).json({\n                    message: \"Note deleted successfully\"\n                });\n            } else {\n                res.status(404).json({\n                    error: \"Note not found\"\n                });\n            }\n        } catch (error) {\n            console.error(\"Error deleting note:\", error);\n            res.status(500).json({\n                error: \"Failed to delete note\"\n            });\n        }\n    } else {\n        res.status(405).json({\n            error: \"Method not allowed\"\n        });\n    }\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaSkvLi9zcmMvcGFnZXMvYXBpL2RlbGV0ZS1ub3RlLmpzLmpzIiwibWFwcGluZ3MiOiI7Ozs7Ozs7O0FBQWtEO0FBQ0c7QUFDbEI7QUFFcEIsZUFBZUcsUUFBUUMsR0FBRyxFQUFFQyxHQUFHO0lBQzVDLElBQUlELElBQUlFLFdBQVcsVUFBVTtRQUMzQixJQUFJO1lBQ0YsTUFBTSxFQUFFQyxHQUFFLEVBQUUsR0FBR0gsSUFBSUk7WUFFbkIsa0NBQWtDO1lBQ2xDLE1BQU1DLEtBQUssTUFBTVQsd0RBQWlCQTtZQUVsQyxvQ0FBb0M7WUFDcEMsTUFBTVUsYUFBYUQsR0FBR0MsV0FBVztZQUNqQyxNQUFNQyxTQUFTLElBQUlULDZDQUFRQSxDQUFDSztZQUM1QixNQUFNSyxTQUFTLE1BQU1GLFdBQVdHLFVBQVU7Z0JBQUUsT0FBT0Y7WUFBTztZQUUxRCxJQUFJQyxPQUFPRSxpQkFBaUIsR0FBRztnQkFDN0IsMERBQTBEO2dCQUMxRCxNQUFNQyxlQUFlZCw4REFBZUE7Z0JBQ3BDLE1BQU1jLGFBQWFDLFFBQVEsVUFBVSxnQkFBZ0JMO2dCQUVyRE4sSUFBSVksT0FBTyxLQUFLQyxLQUFLO29CQUFFQyxTQUFTO2dCQUE0QjtZQUM5RCxPQUFPO2dCQUNMZCxJQUFJWSxPQUFPLEtBQUtDLEtBQUs7b0JBQUVFLE9BQU87Z0JBQWlCO1lBQ2pEO1FBQ0YsRUFBRSxPQUFPQSxPQUFPO1lBQ2RDLFFBQVFELE1BQU0sd0JBQXdCQTtZQUN0Q2YsSUFBSVksT0FBTyxLQUFLQyxLQUFLO2dCQUFFRSxPQUFPO1lBQXdCO1FBQ3hEO0lBQ0YsT0FBTztRQUNMZixJQUFJWSxPQUFPLEtBQUtDLEtBQUs7WUFBRUUsT0FBTztRQUFxQjtJQUNyRDtBQUNGIiwic291cmNlcyI6WyJ3ZWJwYWNrOi8vb2ZmbGluZS1ub3Rlcy8uL3NyYy9wYWdlcy9hcGkvZGVsZXRlLW5vdGUuanM/NGEzYSJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgY29ubmVjdFRvRGF0YWJhc2UgZnJvbSAnLi4vLi4vdXRpbHMvbW9uZ28nO1xuaW1wb3J0IHsgZ2V0UHVzaGVyU2VydmVyIH0gZnJvbSAnLi4vLi4vdXRpbHMvcHVzaGVyJztcbmltcG9ydCB7IE9iamVjdElkIH0gZnJvbSAnbW9uZ29kYic7XG5cbmV4cG9ydCBkZWZhdWx0IGFzeW5jIGZ1bmN0aW9uIGhhbmRsZXIocmVxLCByZXMpIHtcbiAgaWYgKHJlcS5tZXRob2QgPT09ICdERUxFVEUnKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHsgaWQgfSA9IHJlcS5xdWVyeTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgTW9uZ29EQiBkYXRhYmFzZVxuICAgICAgY29uc3QgZGIgPSBhd2FpdCBjb25uZWN0VG9EYXRhYmFzZSgpO1xuXG4gICAgICAvLyBEZWxldGUgdGhlIG5vdGUgZnJvbSB0aGUgZGF0YWJhc2VcbiAgICAgIGNvbnN0IGNvbGxlY3Rpb24gPSBkYi5jb2xsZWN0aW9uKCdub3RlczInKTtcbiAgICAgIGNvbnN0IG5vdGVJZCA9IG5ldyBPYmplY3RJZChpZClcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IGNvbGxlY3Rpb24uZGVsZXRlT25lKHsgXCJfaWRcIjogbm90ZUlkIH0pO1xuXG4gICAgICBpZiAocmVzdWx0LmRlbGV0ZWRDb3VudCA9PT0gMSkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSAnbm90ZS1kZWxldGVkJyBldmVudCBvbiB0aGUgJ25vdGVzJyBjaGFubmVsXG4gICAgICAgIGNvbnN0IHB1c2hlclNlcnZlciA9IGdldFB1c2hlclNlcnZlcigpO1xuICAgICAgICBhd2FpdCBwdXNoZXJTZXJ2ZXIudHJpZ2dlcignbm90ZXMyJywgJ25vdGUtZGVsZXRlZCcsIG5vdGVJZCApO1xuXG4gICAgICAgIHJlcy5zdGF0dXMoMjAwKS5qc29uKHsgbWVzc2FnZTogJ05vdGUgZGVsZXRlZCBzdWNjZXNzZnVsbHknIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmVzLnN0YXR1cyg0MDQpLmpzb24oeyBlcnJvcjogJ05vdGUgbm90IGZvdW5kJyB9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignRXJyb3IgZGVsZXRpbmcgbm90ZTonLCBlcnJvcik7XG4gICAgICByZXMuc3RhdHVzKDUwMCkuanNvbih7IGVycm9yOiAnRmFpbGVkIHRvIGRlbGV0ZSBub3RlJyB9KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgcmVzLnN0YXR1cyg0MDUpLmpzb24oeyBlcnJvcjogJ01ldGhvZCBub3QgYWxsb3dlZCcgfSk7XG4gIH1cbn0iXSwibmFtZXMiOlsiY29ubmVjdFRvRGF0YWJhc2UiLCJnZXRQdXNoZXJTZXJ2ZXIiLCJPYmplY3RJZCIsImhhbmRsZXIiLCJyZXEiLCJyZXMiLCJtZXRob2QiLCJpZCIsInF1ZXJ5IiwiZGIiLCJjb2xsZWN0aW9uIiwibm90ZUlkIiwicmVzdWx0IiwiZGVsZXRlT25lIiwiZGVsZXRlZENvdW50IiwicHVzaGVyU2VydmVyIiwidHJpZ2dlciIsInN0YXR1cyIsImpzb24iLCJtZXNzYWdlIiwiZXJyb3IiLCJjb25zb2xlIl0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(api)/./src/pages/api/delete-note.js\n");

/***/ }),

/***/ "(api)/./src/utils/mongo.js":
/*!****************************!*\
  !*** ./src/utils/mongo.js ***!
  \****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"default\": () => (__WEBPACK_DEFAULT_EXPORT__)\n/* harmony export */ });\n/* harmony import */ var mongodb__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! mongodb */ \"mongodb\");\n/* harmony import */ var mongodb__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(mongodb__WEBPACK_IMPORTED_MODULE_0__);\n\nconst uri = process.env.MONGODB_URI;\nconst dbName = \"offline-notes-db\";\nlet client = null;\nasync function connectToDatabase() {\n    if (client && client.topology && client.topology.isConnected()) {\n        console.log(\"Using existing MongoDB connection\");\n        return client.db(dbName);\n    }\n    try {\n        client = new mongodb__WEBPACK_IMPORTED_MODULE_0__.MongoClient(uri, {\n            useNewUrlParser: true,\n            useUnifiedTopology: true\n        });\n        await client.connect();\n        console.log(\"Connected to MongoDB\");\n        return client.db(dbName);\n    } catch (error) {\n        console.error(\"Error connecting to MongoDB:\", error);\n        throw new Error(\"Failed to connect to the database\");\n    }\n}\n/* harmony default export */ const __WEBPACK_DEFAULT_EXPORT__ = (connectToDatabase);\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaSkvLi9zcmMvdXRpbHMvbW9uZ28uanMuanMiLCJtYXBwaW5ncyI6Ijs7Ozs7O0FBQXNDO0FBRXRDLE1BQU1DLE1BQU1DLFFBQVFDLElBQUlDO0FBQ3hCLE1BQU1DLFNBQVM7QUFFZixJQUFJQyxTQUFTO0FBRWIsZUFBZUM7SUFDYixJQUFJRCxVQUFVQSxPQUFPRSxZQUFZRixPQUFPRSxTQUFTQyxlQUFlO1FBQzlEQyxRQUFRQyxJQUFJO1FBQ1osT0FBT0wsT0FBT00sR0FBR1A7SUFDbkI7SUFFQSxJQUFJO1FBQ0ZDLFNBQVMsSUFBSU4sZ0RBQVdBLENBQUNDLEtBQUs7WUFBRVksaUJBQWlCO1lBQU1DLG9CQUFvQjtRQUFLO1FBQ2hGLE1BQU1SLE9BQU9TO1FBQ2JMLFFBQVFDLElBQUk7UUFDWixPQUFPTCxPQUFPTSxHQUFHUDtJQUNuQixFQUFFLE9BQU9XLE9BQU87UUFDZE4sUUFBUU0sTUFBTSxnQ0FBZ0NBO1FBQzlDLE1BQU0sSUFBSUMsTUFBTTtJQUNsQjtBQUNGO0FBRUEsaUVBQWVWLGlCQUFpQkEsRUFBQyIsInNvdXJjZXMiOlsid2VicGFjazovL29mZmxpbmUtbm90ZXMvLi9zcmMvdXRpbHMvbW9uZ28uanM/OWE1NyJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBNb25nb0NsaWVudCB9IGZyb20gJ21vbmdvZGInO1xuXG5jb25zdCB1cmkgPSBwcm9jZXNzLmVudi5NT05HT0RCX1VSSTtcbmNvbnN0IGRiTmFtZSA9ICdvZmZsaW5lLW5vdGVzLWRiJztcblxubGV0IGNsaWVudCA9IG51bGw7XG5cbmFzeW5jIGZ1bmN0aW9uIGNvbm5lY3RUb0RhdGFiYXNlKCkge1xuICBpZiAoY2xpZW50ICYmIGNsaWVudC50b3BvbG9neSAmJiBjbGllbnQudG9wb2xvZ3kuaXNDb25uZWN0ZWQoKSkge1xuICAgIGNvbnNvbGUubG9nKCdVc2luZyBleGlzdGluZyBNb25nb0RCIGNvbm5lY3Rpb24nKTtcbiAgICByZXR1cm4gY2xpZW50LmRiKGRiTmFtZSk7XG4gIH1cblxuICB0cnkge1xuICAgIGNsaWVudCA9IG5ldyBNb25nb0NsaWVudCh1cmksIHsgdXNlTmV3VXJsUGFyc2VyOiB0cnVlLCB1c2VVbmlmaWVkVG9wb2xvZ3k6IHRydWUgfSk7XG4gICAgYXdhaXQgY2xpZW50LmNvbm5lY3QoKTtcbiAgICBjb25zb2xlLmxvZygnQ29ubmVjdGVkIHRvIE1vbmdvREInKTtcbiAgICByZXR1cm4gY2xpZW50LmRiKGRiTmFtZSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgY29uc29sZS5lcnJvcignRXJyb3IgY29ubmVjdGluZyB0byBNb25nb0RCOicsIGVycm9yKTtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ0ZhaWxlZCB0byBjb25uZWN0IHRvIHRoZSBkYXRhYmFzZScpO1xuICB9XG59XG5cbmV4cG9ydCBkZWZhdWx0IGNvbm5lY3RUb0RhdGFiYXNlOyJdLCJuYW1lcyI6WyJNb25nb0NsaWVudCIsInVyaSIsInByb2Nlc3MiLCJlbnYiLCJNT05HT0RCX1VSSSIsImRiTmFtZSIsImNsaWVudCIsImNvbm5lY3RUb0RhdGFiYXNlIiwidG9wb2xvZ3kiLCJpc0Nvbm5lY3RlZCIsImNvbnNvbGUiLCJsb2ciLCJkYiIsInVzZU5ld1VybFBhcnNlciIsInVzZVVuaWZpZWRUb3BvbG9neSIsImNvbm5lY3QiLCJlcnJvciIsIkVycm9yIl0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(api)/./src/utils/mongo.js\n");

/***/ }),

/***/ "(api)/./src/utils/pusher.ts":
/*!*****************************!*\
  !*** ./src/utils/pusher.ts ***!
  \*****************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

eval("__webpack_require__.r(__webpack_exports__);\n/* harmony export */ __webpack_require__.d(__webpack_exports__, {\n/* harmony export */   \"getPusherServer\": () => (/* binding */ getPusherServer),\n/* harmony export */   \"pusherClient\": () => (/* binding */ pusherClient)\n/* harmony export */ });\n/* harmony import */ var pusher__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! pusher */ \"pusher\");\n/* harmony import */ var pusher__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(pusher__WEBPACK_IMPORTED_MODULE_0__);\n/* harmony import */ var pusher_js__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! pusher-js */ \"pusher-js\");\n/* harmony import */ var pusher_js__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(pusher_js__WEBPACK_IMPORTED_MODULE_1__);\n\n\nlet pusherServer;\n// Client-side\nlet pusherClient;\nif (false) {}\n// Server-side\nfunction getPusherServer() {\n    if (!pusherServer) {\n        pusherServer = new (pusher__WEBPACK_IMPORTED_MODULE_0___default())({\n            appId: \"1610560\",\n            key: \"8611ceb9d9d51debb856\",\n            secret: \"dd73f1af2ad64f8ceaf3\",\n            cluster: \"ap3\"\n        });\n    }\n    return pusherServer;\n}\n\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKGFwaSkvLi9zcmMvdXRpbHMvcHVzaGVyLnRzLmpzIiwibWFwcGluZ3MiOiI7Ozs7Ozs7OztBQUFrQztBQUNHO0FBRXJDLElBQUlFO0FBRUosY0FBYztBQUNkLElBQUlDO0FBQ0osSUFBSSxLQUFrQixFQUFhLEVBSWxDO0FBRUQsY0FBYztBQUNQLFNBQVNNO0lBQ2QsSUFBSSxDQUFDUCxjQUFjO1FBQ2pCQSxlQUFlLElBQUlGLCtDQUFZQSxDQUFDO1lBQzlCVSxPQUFPTixTQUFxQ087WUFDNUNDLEtBQUtSLHNCQUFrQ0U7WUFDdkNPLFFBQVFULHNCQUFxQ1U7WUFDN0NQLFNBQVNILEtBQXNDSTtRQUNqRDtJQUNGO0lBQ0EsT0FBT047QUFDVDtBQUV3QiIsInNvdXJjZXMiOlsid2VicGFjazovL29mZmxpbmUtbm90ZXMvLi9zcmMvdXRpbHMvcHVzaGVyLnRzPzRkZWEiXSwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IFB1c2hlclNlcnZlciBmcm9tICdwdXNoZXInO1xuaW1wb3J0IFB1c2hlckNsaWVudCBmcm9tICdwdXNoZXItanMnO1xuXG5sZXQgcHVzaGVyU2VydmVyOiBQdXNoZXJTZXJ2ZXIgfCB1bmRlZmluZWQ7XG5cbi8vIENsaWVudC1zaWRlXG5sZXQgcHVzaGVyQ2xpZW50OiBQdXNoZXJDbGllbnQgfCB1bmRlZmluZWQ7XG5pZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgcHVzaGVyQ2xpZW50ID0gbmV3IFB1c2hlckNsaWVudChwcm9jZXNzLmVudi5ORVhUX1BVQkxJQ19QVVNIRVJfS0VZISwge1xuICAgIGNsdXN0ZXI6IHByb2Nlc3MuZW52Lk5FWFRfUFVCTElDX1BVU0hFUl9DTFVTVEVSISxcbiAgfSk7XG59XG5cbi8vIFNlcnZlci1zaWRlXG5leHBvcnQgZnVuY3Rpb24gZ2V0UHVzaGVyU2VydmVyKCkge1xuICBpZiAoIXB1c2hlclNlcnZlcikge1xuICAgIHB1c2hlclNlcnZlciA9IG5ldyBQdXNoZXJTZXJ2ZXIoe1xuICAgICAgYXBwSWQ6IHByb2Nlc3MuZW52Lk5FWFRfUFVCTElDX1BVU0hFUl9BUFBfSUQhLFxuICAgICAga2V5OiBwcm9jZXNzLmVudi5ORVhUX1BVQkxJQ19QVVNIRVJfS0VZISxcbiAgICAgIHNlY3JldDogcHJvY2Vzcy5lbnYuTkVYVF9QVUJMSUNfUFVTSEVSX1NFQ1JFVCEsXG4gICAgICBjbHVzdGVyOiBwcm9jZXNzLmVudi5ORVhUX1BVQkxJQ19QVVNIRVJfQ0xVU1RFUiEsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuIHB1c2hlclNlcnZlcjtcbn1cblxuZXhwb3J0IHsgcHVzaGVyQ2xpZW50IH07Il0sIm5hbWVzIjpbIlB1c2hlclNlcnZlciIsIlB1c2hlckNsaWVudCIsInB1c2hlclNlcnZlciIsInB1c2hlckNsaWVudCIsInByb2Nlc3MiLCJlbnYiLCJORVhUX1BVQkxJQ19QVVNIRVJfS0VZIiwiY2x1c3RlciIsIk5FWFRfUFVCTElDX1BVU0hFUl9DTFVTVEVSIiwiZ2V0UHVzaGVyU2VydmVyIiwiYXBwSWQiLCJORVhUX1BVQkxJQ19QVVNIRVJfQVBQX0lEIiwia2V5Iiwic2VjcmV0IiwiTkVYVF9QVUJMSUNfUFVTSEVSX1NFQ1JFVCJdLCJzb3VyY2VSb290IjoiIn0=\n//# sourceURL=webpack-internal:///(api)/./src/utils/pusher.ts\n");

/***/ })

};
;

// load runtime
var __webpack_require__ = require("../../webpack-api-runtime.js");
__webpack_require__.C(exports);
var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
var __webpack_exports__ = (__webpack_exec__("(api)/./src/pages/api/delete-note.js"));
module.exports = __webpack_exports__;

})();