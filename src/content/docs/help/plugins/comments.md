---
title: Comments
description: Review any Markdown note with threaded comments.
---

Comments adds a review mode to Markdown notes. Select text in a note, leave a comment, and reply to build a thread beside the passage it discusses.

## Review a note

Open a Markdown note and choose the **Review** icon in the view header, **Review** in the view menu, or the **Toggle review mode** command. The note opens as a review in the same tab. Choose **Source** or the header action to return to the Markdown editor.

In review mode:

- Select text in a section to start a thread, then send it. Reply, edit, resolve and reopen threads from the comment controls.
- Filter the threads to show open, resolved, or orphaned comments.
- Press Cmd/Ctrl+F or use the find control to search the note and its comments.

Review mode never changes the note text. You still edit the note in the Markdown view.

## Comments sidebar

The **Comments** sidebar lists the active note's threads in document order. Each thread shows an excerpt of the commented lines and their line numbers. Choose a thread to open the review at that passage. You can reply and send from the sidebar too.

## When the note changes

Comments follow their text when you edit the note. If the commented passage moves, the thread moves with it. If the text is removed, the thread is kept as an orphaned comment with its original quote. Remove orphaned threads you no longer need from the review.

## Where comments are stored

Comments are saved in your vault's `.lapis/comments` folder, not in the note itself, so your Markdown stays unchanged. Renaming a note keeps its comments, and deleting a note removes them. Sync does not copy the `.lapis` folder, so comments stay on the device where you wrote them.

Vault search includes comment text, so you can find a note by what a reviewer said about it.

## Source and availability

[Plugin source](https://github.com/lapismd/lapis-plugins/tree/main/packages/comments). See [plugin availability](/help/plugins/core-plugins-overview/) and check your app’s plugin list in Settings.
