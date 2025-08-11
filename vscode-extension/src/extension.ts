import * as path from 'path';
import * as vscode from 'vscode';
import fetch from 'node-fetch';
import { captureAndSendContext, sendNote, sendTodo } from './context';

export function activate(context: vscode.ExtensionContext) {
    vscode.window.showInformationMessage('Workstate extension activated.');
    // Capture context on activation
    captureAndSendContext();
    // Optionally, capture on file/terminal events
    vscode.window.onDidChangeVisibleTextEditors(captureAndSendContext);
    vscode.window.onDidChangeTextEditorSelection(captureAndSendContext);
    vscode.window.onDidOpenTerminal(captureAndSendContext);
    vscode.window.onDidCloseTerminal(captureAndSendContext);
    // Register command for adding a note
    context.subscriptions.push(
        vscode.commands.registerCommand('workstate.addNote', async () => {
            const note = await vscode.window.showInputBox({ prompt: 'Enter a note to save to your work state' });
            if (note) {
                await sendNote(note);
            }
        })
    );
    // Register command for adding a TODO
    context.subscriptions.push(
        vscode.commands.registerCommand('workstate.addTodo', async () => {
            const todo = await vscode.window.showInputBox({ prompt: 'Enter a TODO to save to your work state' });
            if (todo) {
                await sendTodo(todo);
            }
        })
    );
    // Register command to view work states
    context.subscriptions.push(
        vscode.commands.registerCommand('workstate.viewStates', async () => {
            const panel = vscode.window.createWebviewPanel(
                'workstateView',
                'Work States',
                vscode.ViewColumn.One,
                { enableScripts: true }
            );
            panel.webview.html = await getWorkStatesHtml();
        })
    );
    async function getWorkStatesHtml(): Promise<string> {
        const res = await fetch('http://localhost:8000/workstates');
        const workstates = await res.json();
        let html = `<html><body><h2>Saved Work States</h2><table border='1' style='border-collapse:collapse;width:100%'>`;
        html += `<tr><th>Timestamp</th><th>Files</th><th>Notes</th><th>TODOs</th><th>Git</th><th>Action</th></tr>`;
        for (const ws of workstates) {
            html += `<tr><td>${ws.timestamp}</td><td>${ws.files_open}</td><td>${ws.notes}</td><td>${ws.todos}</td><td><pre style='max-width:300px;overflow-x:auto;'>${ws.git_activity}</pre></td><td><button onclick="window.vscodeApi.postMessage({ type: 'restore', id: ${ws.id} })">Restore</button></td></tr>`;
        }
        html += `</table><div id='feedback'></div><script>
        window.vscodeApi = acquireVsCodeApi();
        window.addEventListener('message', event => {
            if(event.data && event.data.type === 'feedback') {
                document.getElementById('feedback').innerText = event.data.message;
            }
        });
        </script></body></html>`;
        return html;
    }

    // Handle restore messages from the Webview
    vscode.window.registerWebviewPanelSerializer('workstateView', {
        async deserializeWebviewPanel(panel) {
            panel.webview.onDidReceiveMessage(async message => {
                if (message.type === 'restore') {
                    await restoreWorkState(message.id);
                }
            });
        }
    });

    async function restoreWorkState(id: number) {
        // Trigger backend to call Rust agent for restore
        const res = await fetch(`http://localhost:8000/restore?id=${id}`, { method: 'POST' });
        if (res.ok) {
            vscode.window.showInformationMessage('Work state restore triggered.');
        } else {
            vscode.window.showErrorMessage('Failed to trigger work state restore.');
        }
    }
}

export function deactivate() {}
