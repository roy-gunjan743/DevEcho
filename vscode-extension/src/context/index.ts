import * as vscode from 'vscode';
import fetch from 'node-fetch';

export async function captureAndSendContext() {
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
		await fetch('http://localhost:8000', {
			method: 'POST',
			body: JSON.stringify(context),
			headers: { 'Content-Type': 'application/json' }
		});
	} catch (e) {
		vscode.window.showErrorMessage('Failed to send context: ' + e);
	}
}

export async function sendNote(note: string) {
	const context = { notes: note };
	try {
		await fetch('http://localhost:8000', {
			method: 'POST',
			body: JSON.stringify(context),
			headers: { 'Content-Type': 'application/json' }
		});
		vscode.window.showInformationMessage('Note sent to backend.');
	} catch (e) {
		vscode.window.showErrorMessage('Failed to send note: ' + e);
	}
}

export async function sendTodo(todo: string) {
	const context = { todos: todo };
	try {
		await fetch('http://localhost:8000', {
			method: 'POST',
			body: JSON.stringify(context),
			headers: { 'Content-Type': 'application/json' }
		});
		vscode.window.showInformationMessage('TODO sent to backend.');
	} catch (e) {
		vscode.window.showErrorMessage('Failed to send TODO: ' + e);
	}
}
