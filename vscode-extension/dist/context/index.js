"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.captureAndSendContext = captureAndSendContext;
exports.sendNote = sendNote;
exports.sendTodo = sendTodo;
const vscode = __importStar(require("vscode"));
const node_fetch_1 = __importDefault(require("node-fetch"));
async function captureAndSendContext() {
    const editors = vscode.window.visibleTextEditors;
    const files = editors.map(e => e.document.uri.fsPath);
    const cursors = editors.map(e => ({
        file: e.document.uri.fsPath,
        selections: e.selections.map(sel => ({
            start: sel.start,
            end: sel.end
        }))
    }));
    const terminals = vscode.window.terminals.map(t => t.name);
    const context = {
        files_open: files,
        cursors,
        terminals
    };
    try {
        await (0, node_fetch_1.default)('http://localhost:8000', {
            method: 'POST',
            body: JSON.stringify(context),
            headers: { 'Content-Type': 'application/json' }
        });
    }
    catch (e) {
        vscode.window.showErrorMessage('Failed to send context: ' + e);
    }
}
async function sendNote(note) {
    const context = { notes: note };
    try {
        await (0, node_fetch_1.default)('http://localhost:8000', {
            method: 'POST',
            body: JSON.stringify(context),
            headers: { 'Content-Type': 'application/json' }
        });
        vscode.window.showInformationMessage('Note sent to backend.');
    }
    catch (e) {
        vscode.window.showErrorMessage('Failed to send note: ' + e);
    }
}
async function sendTodo(todo) {
    const context = { todos: todo };
    try {
        await (0, node_fetch_1.default)('http://localhost:8000', {
            method: 'POST',
            body: JSON.stringify(context),
            headers: { 'Content-Type': 'application/json' }
        });
        vscode.window.showInformationMessage('TODO sent to backend.');
    }
    catch (e) {
        vscode.window.showErrorMessage('Failed to send TODO: ' + e);
    }
}
