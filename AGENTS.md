# Cellbank Frontend Design and Engineering Rules

## Design around the task

Cellbank serves a working repair shop. Before designing a screen, identify who uses it, what they came to do, and what information they need first. Use that to determine the layout and the most prominent action.

The redesign covers every user-facing surface. Treat the current interface as a reference for functionality. Reconsider its composition, typography, spacing, controls, and visual hierarchy on each redesigned route.

- Give each screen a clear heading and each task a clear primary action. Use secondary actions close to the data they affect. For example, “Cancel email change” belongs beside the pending address.
- Group related fields with alignment, headings, and whitespace. A repair intake form can occupy one continuous surface. Add a separate panel when it represents a distinct task or information group.
- Use tables and lists for records people need to scan and compare. Reserve prominent metrics for values that help someone make a decision.
- Include copy that helps the user understand, navigate, or act. Omit decorative badges, filler subtitles, and headings that repeat the control below them.

## Brand and material

- Use the actual Cellbank shop logo and preserve its lettering, proportions, and colors. Use PNG or WebP for brand assets. Follow the no-SVG constraint for redesigned visuals, including icons and charts. Check the rendered output of existing icon components.
- Use white as the light-mode canvas, shop blue for primary actions and selection, and shop red for signature accents. Introduce additional colors for meaningful statuses or data series. Pair status colors with a label or recognizable symbol.
- Use a dark neutral canvas in dark mode. Tune text, surfaces, shadows, chart colors, and focus indicators for each theme.
- Build soft neumorphic depth with a consistent upper-left light source. Use a top-left highlight and a translucent lower-right shadow for raised controls, with inset shadows for editable fields and pressed states.
- Keep broad reading areas quiet. Apply depth where it tells the user something can be pressed, edited, or treated as a distinct group. Use a visible edge when a shadow alone makes a control hard to identify.
- Centralize colors, spacing, type, radii, shadows, and motion in shared CSS variables. Start around 32px corners for prominent panels and 16px for controls. Scale them to the size of the element.

## Typography and controls

Use Plus Jakarta Sans for headings and DM Sans for body text and controls, with system fallbacks. Keep operational screens compact enough to scan comfortably. Give buttons concise labels and size them to their importance. Preserve comfortable touch targets when the visible control is small.

Make default, hover, pressed, selected, focused, disabled, loading, and invalid states distinguishable wherever they apply. Keyboard focus must remain visible throughout an animation. Give icon-only controls accessible names.

## Motion and feedback

Motion is part of Cellbank’s identity. Use it for details a person can perceive: a button pressing inward, a field becoming available, a panel entering, or a report updating.

- Use two small points of light tracing a rounded perimeter as a signature effect. Reserve it for prominent surfaces and brief field interactions. Keep typing areas, labels, and focus indicators clear.
- Match skeletons to the final layout. As data becomes available, let the content fade in and rise a short distance. Keep the page stable and show immediately available content directly.
- Use brief transitions for controls and slightly longer entrances for charts. Avoid replaying entrances on routine refreshes or animating every surface at once.
- Respect reduced-motion preferences. Show final positions and values immediately and retain a clear static indication of focus, selection, or error.

## Forms, navigation, and data

- Use specific inline validation, such as “Choose a customer to continue.” Associate messages with their fields, preserve entered values, and focus the first invalid field after submission. Use toasts for overall action outcomes.
- Style scrollbars where supported while preserving native wheel, drag, touch, and keyboard scrolling.
- Keep theme controls, page navigation, and account controls visually distinct. Make the active route and current theme easy to identify in both expanded and compact navigation.
- Give line charts a legible trend line, quiet gridlines, clear units, and accessible exact values. Use translucent brand-color fills for bars while keeping their endpoints easy to compare.
- Animate bars from the zero baseline to their actual signed values on first load. Keep totals, currency precision, and dates accurate. Distinguish zero, missing data, loading, and failure.

## Engineering and review

Follow the repository’s JavaScript, CSS, routing, and lint conventions. Inspect existing components and their callers before changing them. Reuse working API and state logic. Preserve authentication, authorization, session handling, and the boundary between internal repair information and customer-visible updates.

Review each redesigned route in light and dark mode, at desktop and mobile widths, with keyboard navigation and reduced motion. Check long labels, validation, loading, empty, and error states. Check the initial theme with saved preferences and system defaults before the app loads. Run `npm run build` and report which workflows were verified.

During review, ask three questions: Can the user find the next action? Does each raised surface have a purpose? Can the user understand the screen with animation disabled? Revise the layout wherever the answer is unclear.