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
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const node_fetch_1 = __importDefault(require("node-fetch"));
const context_1 = require("./context");
function activate(context) {
    vscode.window.showInformationMessage('Workstate extension activated.');
    // Capture context on activation
    (0, context_1.captureAndSendContext)();
    // Optionally, capture on file/terminal events
    vscode.window.onDidChangeVisibleTextEditors(context_1.captureAndSendContext);
    vscode.window.onDidChangeTextEditorSelection(context_1.captureAndSendContext);
    vscode.window.onDidOpenTerminal(context_1.captureAndSendContext);
    vscode.window.onDidCloseTerminal(context_1.captureAndSendContext);
    // Register command for adding a note
    context.subscriptions.push(vscode.commands.registerCommand('workstate.addNote', async () => {
        const note = await vscode.window.showInputBox({ prompt: 'Enter a note to save to your work state' });
        if (note) {
            await (0, context_1.sendNote)(note);
        }
    }));
    // Register command for adding a TODO
    context.subscriptions.push(vscode.commands.registerCommand('workstate.addTodo', async () => {
        const todo = await vscode.window.showInputBox({ prompt: 'Enter a TODO to save to your work state' });
        if (todo) {
            await (0, context_1.sendTodo)(todo);
        }
    }));
    // Register command to view work states
    context.subscriptions.push(vscode.commands.registerCommand('workstate.viewStates', async () => {
        const panel = vscode.window.createWebviewPanel('workstateView', 'Work States', vscode.ViewColumn.One, { enableScripts: true });
        panel.webview.html = await getWorkStatesHtml();
    }));
    async function getWorkStatesHtml() {
        const res = await (0, node_fetch_1.default)('http://localhost:8000/workstates');
        const workstates = await res.json();
        let html = `<html><body><h2>Saved Work States</h2><ul>`;
        for (const ws of workstates) {
            html += `<li><b>${ws.timestamp}</b><br>Files: ${ws.files_open}<br>Notes: ${ws.notes}<br>TODOs: ${ws.todos}<br>Git: <pre>${ws.git_activity}</pre></li><hr/>`;
        }
        html += `</ul></body></html>`;
        return html;
    }
}
function deactivate() { }
