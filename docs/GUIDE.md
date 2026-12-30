# Survey walkthrough

Use the synthetic [East Annex project](../public/east-annex.json). The app starts with the same plan. Switch back to Survey at any point in the session.

## Walk the floor

1. Check **CAM-01 กล้องหน้าประตู** in the lobby. Select the symbol in the drawing or use **Objects** and select the camera. On a phone use **Edit** after selecting the symbol. Label, position, size, angle, network fields, model and device notes belong to the equipment. Numeric fields apply on blur or Enter.
2. Drag the camera. Trace **C-01 → SW-01 / P08**. Select a cable to change its type, color, line, routing, label position or animated flow. The switch uses reserved example addresses.
3. To create a new run, add a device from **Equipment**, move it into place and use **Connect**. Choose the cable type and select two different devices in order. A pair can have one cable. Edit the new cable to add port information.
4. Choose **Region** and click the drawing to place its upper-left corner. Use **Note** in the same way. Give notes explicit line breaks and enough room for the text. Drag to reposition. Use **Objects** for overlapping items and hidden equipment.
5. Check **2.5D** and export **SVG** from either angle. The SVG captures the diagram, including the floor plan and visible text. It omits editor controls, the grid and moving markers.
6. Return to **2D**, choose **Save** and check your downloads for watchdocs.json. Verify the file in another tab via **Open**. A valid import prompts for replacement. Cancel to keep the current work. Invalid input leaves it intact. If the view is off screen use **Fit**.

## Start your own drawing

Save anything you need before choosing **New survey**. Confirm to clear the diagram. **Plan** accepts PNG, WebP and JPEG up to 5 MiB, 8192 pixels per side and 16 megapixels. Choose a file and adjust opacity. One image pixel equals one drawing unit. Replacing a plan preserves equipment coordinates. Use a static image with the same origin and scale.

**Select** moves objects. **Pan** moves the viewport. Use the lock to prevent accidental panning, and Snap for grid alignment. Dragging a locked device is disabled. Deleting a device removes its attached cables. There is no undo stack. Save intermediate files as checkpoints.

With the canvas focused, use V for Select, H for Pan, C for Connect, T for Note and R for Region. Enter places a note or region at the center. Escape cancels the tool. Delete or Backspace removes the current selection. Use +, − and 0 for zoom and fit. Standard Tab, Enter and Space operate controls. Use Objects and numeric fields as an alternative to dragging.

## Document the job

- **Preview** shows a source editor and a filtered result. Markdown supports tables and emphasis. HTML documents retain common structural formatting. Styles, media, forms and embedded behavior are excluded. Export keeps raw Markdown or filtered HTML. Share sends source text through the browser's share sheet or clipboard.
- **Notes** supports font choices, size, emphasis, alignment and lists. Pasted content is plain text. Save downloads a formatted HTML note. Share sends plain text. Installed fonts and rich editing support vary across browsers.
- **Automation** models a workflow. Add nodes from the palette, select them to edit configuration, variables and actions, and choose an output then another input to link nodes. Escape cancels linking. **Simulate** lists dependency order, including all branches. No expressions, credentials or scripts are evaluated. Use synthetic values. Save downloads a descriptive JSON snapshot with no import path.

Only the survey's JSON is reopenable in WatchDocs. Verify each download before closing the tab. A download request can leave the unsaved warning active. Open a confirmed saved Survey file to replace its draft when needed.

## Review and hand off

Use the [gallery](screenshots/README.md) to compare the 2D and angled views, follow the phone inspector, and see Save, Open, import recovery and SVG export in context. The [sample 2D SVG](evidence/survey.svg) and [angled SVG](evidence/angled.svg) show the same fictional installation. Use editable JSON for the next installer and SVG for a drawing-only review. The angled view helps inspect routing and does not measure optical coverage or cable length.


For a phone layout, use **Fit** for an overview, then zoom and pan to read port labels. Preview stacks source above the result on narrow screens. In Notes, scroll to the checklist and save from the bottom bar. In Automation, use **Nodes** and **Inspect** for the palette and settings, or **Locate node** to center a step.

In the sample Markdown schedule, **CAM-01** maps to **P08** and **CAM-02** to **P09**. Edit a row to compare source and output. Switch to **HTML** for the Camera schedule fragment and choose **Export filtered HTML** to save what the preview retains. In Notes, select the three handover checks, choose **Numbered list**, then use **Save to Device**. In Automation, **Simulate** lists six steps in the sample. Both branches end at **Notify Ops**. Save a workflow snapshot to review its nodes, edges and variables. The webhook secret placeholder is excluded.
