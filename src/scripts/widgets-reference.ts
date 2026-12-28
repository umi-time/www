type Attribute = {
  name: string;
  type: string;
  default: string;
  description: string;
  property?: string;
};

type Component = {
  name: string;
  purpose: string;
  importName: string;
  example: string;
  attributes: Attribute[];
  properties?: string;
  methods?: string[];
  event?: string;
  styling: string;
  accessibility?: string;
  notes?: string;
};

const attr = (
  name: string,
  type: string,
  defaultValue: string,
  description: string,
  property = name,
): Attribute => ({ name, type, default: defaultValue, description, property });
const bool = (name: string, description: string, property = name) =>
  attr(name, "boolean", "false", description, property);
const latitude = () =>
  attr("latitude", "number", "0", "Latitude in degrees; clamped to −90…90.");
const longitude = () =>
  attr("longitude", "number", "0", "Longitude in degrees; east positive.");
const live = () =>
  bool("live", "Use the current time and update automatically.");
const dark = () => bool("dark", "Use the dark color scheme.");
const interval = (value: string) =>
  attr(
    "update-interval",
    "positive integer (ms)",
    value,
    "Refresh interval.",
    "updateInterval",
  );
const fixedTime = () =>
  attr(
    "value",
    "string",
    "unset",
    "Fixed date string or parseable Umi-Time string; live takes precedence.",
  );
const offset = () =>
  attr(
    "offset",
    "number (umi)",
    "0",
    "Offset from the base time; one umi is four minutes.",
  );
const label = () => attr("label", "string", '""', "Display label.");
const locationExample = `<umi-location label="London" latitude="51.51" longitude="-0.13"></umi-location>`;
const rowExample = `<umi-timeline-row label="London" latitude="51.51" longitude="-0.13"></umi-timeline-row>`;

export const groups: { id: string; title: string; components: Component[] }[] =
  [
    {
      id: "clock-and-readouts",
      title: "Clock and Readouts",
      components: [
        {
          name: "umi-clock",
          purpose: "Live analog and digital clock with local solar context.",
          importName: "umi-clock",
          example: `<umi-clock latitude="35.14" longitude="-120.64" size="240px"></umi-clock>`,
          attributes: [
            latitude(),
            longitude(),
            attr(
              "timezone",
              "IANA time zone",
              "browser time zone",
              "Time zone for the civil-time display.",
            ),
            offset(),
            attr(
              "size",
              "CSS size",
              "900px",
              "Width and height of the clock. Pixel sizes are recommended for the solar ring.",
            ),
            dark(),
          ],
          methods: [
            "setLocation(lat: number, lon: number): void — clamp and set coordinates.",
            "setSize(size: string): void — set the CSS size.",
            "start(): void / stop(): void — start or cancel the animation-frame update loop.",
          ],
          styling:
            "The size attribute controls the internal square; sizing only the host does not resize it. The solar-ring mask is calculated from the numeric part of size as pixels. Dark mode uses the dark attribute. No shadow parts or documented CSS custom properties.",
          accessibility:
            "The SVG clock is visual; it has no dedicated accessible name or live-region announcement. Provide an accessible text alternative when needed.",
        },
        {
          name: "umi-readout",
          purpose:
            "Human-readable umi, with optional seconds and local day phase.",
          importName: "umi-readout",
          example: `<umi-readout live seconds longitude="-120.64"></umi-readout>`,
          attributes: [
            fixedTime(),
            live(),
            bool("seconds", "Show umi-seconds.", "showSeconds"),
            attr(
              "longitude",
              "number or unset",
              "unset",
              "Add local day phase; clamped to −180…180.",
            ),
            interval("250"),
          ],
          properties:
            "value and longitude are string | null and number | null respectively. Setting either to null removes its attribute.",
          methods: [
            "setLongitude(lon: number | null): void — clamp longitude or remove local context.",
            "render(): void — refresh immediately.",
            "start(): void / stop(): void — start or stop the refresh timer; start does not set live.",
          ],
          notes:
            "Without value, the current time is rendered once unless live is enabled. Invalid fixed input displays “Invalid time”. In live mode the value attribute is ignored.",
          styling:
            "Inline-flex host inherits text styling. Shadow parts: time, symbol, seconds, day-phase. No component-specific CSS custom properties or dark attribute.",
          accessibility:
            "Renders a time element with an ISO datetime; the decorative symbol is aria-hidden. Updates are not announced by a live region.",
        },
        {
          name: "umi-timestamp",
          purpose: "Formatted Umi-Time string for a fixed or live moment.",
          importName: "umi-timestamp",
          example: `<umi-timestamp live format="yyyy-MM-ddUuuu:sss"></umi-timestamp>`,
          attributes: [
            fixedTime(),
            live(),
            attr(
              "format",
              "format string",
              "uuu:sss",
              "Umi-Time library format specifier.",
            ),
            attr(
              "longitude",
              "number or unset",
              "unset",
              "Local context for format specifiers; clamped to −180…180.",
            ),
            interval("250"),
          ],
          properties:
            "value and format are strings; longitude is number | null. Set longitude to null to remove local context.",
          methods: [
            "setLongitude(lon: number): void — clamp and set longitude.",
            "start(): void / stop(): void — start or stop the refresh timer; start does not set live.",
          ],
          notes:
            "Without value, the current time is rendered once unless live is enabled. Invalid fixed input displays “Invalid time”. In live mode the value attribute is ignored. Changing update-interval while running takes effect after restarting the timer.",
          styling:
            "Inline host inherits text styling. Shadow part: time. No component-specific CSS custom properties or dark attribute.",
          accessibility:
            "Renders a time element with an ISO datetime. Updates are not announced by a live region.",
        },
      ],
    },
    {
      id: "world-map-and-locations",
      title: "World Map and Locations",
      components: [
        {
          name: "umi-world-map",
          purpose: "Mercator map with optional solar, grid, and clock layers.",
          importName: "umi-world-map",
          example: `<umi-world-map live show-terminator show-pinned-clocks>
  <umi-location label="London" latitude="51.51" longitude="-0.13"></umi-location>
</umi-world-map>`,
          attributes: [
            attr(
              "value",
              "date string",
              '""',
              "Base date accepted by new Date(); ignored in live mode.",
            ),
            live(),
            offset(),
            dark(),
            bool(
              "show-terminator",
              "Show the day/night boundary.",
              "showTerminator",
            ),
            bool(
              "show-latitude-grid",
              "Show latitude lines.",
              "showLatitudeGrid",
            ),
            bool(
              "show-longitude-grid",
              "Show longitude lines.",
              "showLongitudeGrid",
            ),
            bool(
              "show-pinned-clocks",
              "Show clocks at child locations.",
              "showPinnedClocks",
            ),
            bool(
              "show-cursor-clock",
              "Show a clock at the pointer.",
              "showCursorClock",
            ),
            bool(
              "show-map-overlay",
              "Enable the map overlay layer.",
              "showMapOverlay",
            ),
            bool(
              "show-grid-overlay",
              "Enable the grid overlay layer.",
              "showGridOverlay",
            ),
            bool(
              "show-terminator-overlay",
              "Enable the terminator overlay layer.",
              "showTerminatorOverlay",
            ),
            bool(
              "show-clock-overlay",
              "Enable the clock overlay layer.",
              "showClockOverlay",
            ),
            attr(
              "update-interval",
              "positive number (ms)",
              "250",
              "Refresh interval; invalid values reset to 250 ms.",
              "updateInterval",
            ),
            attr(
              "src",
              "URL string",
              '""',
              "Optional map SVG URL; empty uses the bundled SVG.",
            ),
          ],
          properties:
            "locations is a read-only UmiLocation[] snapshot of descendant umi-location elements. The boolean show* properties reflect their corresponding attributes.",
          methods: [
            "addLocation(label: string, latitude: number, longitude: number): UmiLocation — append and return a location.",
            "getMapOverlayLayer(), getGridOverlayLayer(), getTerminatorOverlayLayer(), getClockOverlayLayer(): SVGGElement — return the corresponding SVG layers.",
            "start(): void / stop(): void — start the live timer if live is enabled, or stop it.",
            "render(): Promise<void> — asynchronously redraw the map and its layers.",
          ],
          event:
            "umi-location-hover — map click or fine-pointer movement; detail: { latitude: number, longitude: number }; bubbles: no; composed: no.",
          notes:
            "Without value, the map renders the current time; it only refreshes on its timer when live is enabled. Importing the map also registers umi-location. Overlay visibility properties default to false, but overlay layer display is changed when its attribute changes.",
          styling:
            "Block host with a built-in aspect ratio; set its width on the host. Shadow part: map. Dark mode uses dark. No component-specific CSS custom properties.",
          accessibility:
            "Map interaction uses pointer movement and clicks; the implementation provides no keyboard equivalent or accessible map description. Supply an alternative way to access location information.",
        },
        {
          name: "umi-location",
          purpose: "Nonvisual location data for a world map.",
          importName: "umi-location",
          example: `<umi-world-map show-pinned-clocks>
  ${locationExample}
</umi-world-map>`,
          attributes: [
            label(),
            latitude(),
            attr(
              "longitude",
              "number",
              "0",
              "Longitude in degrees; unlike timeline rows, it is not clamped.",
            ),
            attr("color", "string", '""', "Optional color metadata."),
            attr(
              "timezone",
              "string",
              '""',
              "Optional IANA time zone metadata.",
            ),
          ],
          event:
            "umi-location-change — an observed attribute changes; detail: null; bubbles: yes; composed: yes.",
          notes:
            "The map example also requires the umi-world-map entry, which registers umi-location.",
          styling:
            "Data element; it has no shadow parts or CSS custom properties.",
        },
        {
          name: "umi-timezones",
          purpose: "Time zone boundary overlay inside a world map.",
          importName: "umi-timezones",
          example: `<umi-world-map show-grid-overlay>
  <umi-timezones></umi-timezones>
</umi-world-map>`,
          attributes: [
            attr(
              "src",
              "GeoJSON URL",
              '""',
              "Empty uses bundled time zone data.",
            ),
          ],
          notes:
            "Place inside umi-world-map and enable show-grid-overlay. Importing umi-timezones also imports the world map. Custom data is fetched from src.",
          styling:
            "Renders into the map's grid overlay; no shadow parts, CSS custom properties, or dark attribute of its own.",
        },
      ],
    },
    {
      id: "timeline-and-explorer",
      title: "Timeline and Explorer",
      components: [
        {
          name: "umi-timeline",
          purpose:
            "Compare local daylight across locations on a shared timeline.",
          importName: "umi-timeline",
          example: `<umi-timeline live show-phases>
  <umi-timeline-row label="London" latitude="51.51" longitude="-0.13"></umi-timeline-row>
  <umi-timeline-row label="Tokyo" latitude="35.68" longitude="139.69"></umi-timeline-row>
</umi-timeline>`,
          attributes: [
            attr(
              "value",
              "date string",
              "construction time",
              "Fixed date accepted by new Date(); ignored in live mode.",
            ),
            live(),
            bool("show-phases", "Show local day-phase grid.", "showPhases"),
            dark(),
            interval("1000"),
          ],
          properties:
            "value returns the base date as an ISO string; setting it parses a date string. showPhases and updateInterval correspond to their hyphenated attributes.",
          methods: [
            "addLocation(label: string, latitude: number, longitude: number): UmiTimelineRow — append and return a row; coordinates are clamped.",
            "shiftDays(days: number): void — shift the selected time and leave live mode.",
            "resetToLive(): void — clear the selection and enable live mode.",
            "start(): void / stop(): void — start or stop the refresh timer; start does not set live.",
          ],
          event:
            "umi-select — while a pointer scrubs the timeline; detail: { umiTime: UmiTime, umi: number, rows: UmiTimelineRowSnapshot[] }. Each row contains label, latitude, longitude, dayPhase, sunriseUmi and sunsetUmi (the last two are number | null). Bubbles: yes; composed: no.",
          notes:
            "Importing umi-timeline also registers umi-timeline-row and umi-readout. Changing the date leaves live mode; scrubbing holds a selected time without removing the live attribute. Use resetToLive() to resume.",
          styling:
            "Block host; set its width on the host. No shadow parts. Host custom properties --bg, --surface, --border, --text, --muted and --playhead control the light theme; dark mode sets its own values inside the shadow tree.",
          accessibility:
            "Date input has the accessible label “UTC Date”; native buttons have text and date-step titles. Track scrubbing is pointer-only and has no keyboard equivalent. Provide an alternative time selection control.",
        },
        {
          name: "umi-timeline-row",
          purpose: "Nonvisual location definition for a timeline.",
          importName: "umi-timeline",
          example: `<umi-timeline>
  ${rowExample}
</umi-timeline>`,
          attributes: [
            label(),
            latitude(),
            attr(
              "longitude",
              "number",
              "0",
              "Longitude in degrees; clamped to −180…180.",
            ),
          ],
          event:
            "umi-row-change — an observed attribute changes; detail: null; bubbles: yes; composed: no.",
          styling:
            "Data element; it has no shadow parts or CSS custom properties.",
        },
        {
          name: "umi-time-explorer",
          purpose: "Controls for selecting day and time offsets.",
          importName: "umi-time-explorer",
          example: `<umi-time-explorer id="widget-demo-explorer"></umi-time-explorer>
<umi-clock id="widget-demo-clock" latitude="35.14" longitude="-120.64" size="240px"></umi-clock>
<script type="module">
  import "@umi-time/widgets/elements/umi-time-explorer";
  import "@umi-time/widgets/elements/umi-clock";
  const explorer = document.querySelector("#widget-demo-explorer");
  const clock = document.querySelector("#widget-demo-clock");
  explorer.addEventListener("umi-time-change", (event) => {
    clock.offset = event.detail.offset;
  });
</script>`,
          attributes: [
            attr(
              "mode",
              '"datetime" | "day" | "time"',
              "datetime",
              "Select visible controls; invalid values use datetime.",
            ),
          ],
          event:
            "umi-time-change — slider input or Live button; detail: { offset: number }, equal to day offset × 360 plus umi offset; bubbles: yes; composed: yes.",
          notes:
            "The offsets are relative to the current time. The day slider ranges from −182 to +183 days and the time slider from −179 to +180 umi. Importing the explorer also registers umi-readout.",
          styling:
            "Flex host; size its container to fit. No shadow parts, CSS custom properties, or dark attribute.",
          accessibility:
            "Native range inputs and the Live button support keyboard interaction. The visible Day and Time text is not associated with the sliders as accessible labels; supply an alternative control when accessible slider names are required. No live-region announcements.",
        },
      ],
    },
    {
      id: "menus-tips-and-demos",
      title: "Menus, Tips, and Demos",
      components: [
        {
          name: "umi-options-menu",
          purpose: "Checkbox menu built from child options.",
          importName: "umi-options-menu",
          example: `<umi-options-menu label="Display">
  <umi-option value="grid" checked>Show grid</umi-option>
  <umi-option value="labels">Show labels</umi-option>
</umi-options-menu>`,
          attributes: [
            attr(
              "label",
              "string",
              "Options",
              "Heading shown inside the menu.",
            ),
            attr(
              "storage-key",
              "string",
              "unset",
              "Optional localStorage key prefix; read when options are built.",
              "—",
            ),
          ],
          properties:
            "label is a string. storage-key has no corresponding component property and is not an observed attribute.",
          event:
            "umi-option-change — each option is initialized or a checkbox changes; detail: { value: string, checked: boolean }; bubbles: yes; composed: yes. Initialization can recur when the menu rebuilds.",
          notes:
            "Importing umi-options-menu also registers umi-option. Saved choices use the key prefix followed by ':' and the option value.",
          styling:
            "Block, relatively positioned host; the menu opens to its right. No shadow parts, CSS custom properties, or dark attribute.",
          accessibility:
            "Native button has the fixed accessible name “Options Menu”; checkboxes have labels and support keyboard use. The menu does not expose expanded state, implement Escape-to-close, or manage focus.",
        },
        {
          name: "umi-option",
          purpose: "Nonvisual checkbox definition for an options menu.",
          importName: "umi-options-menu",
          example: `<umi-options-menu label="Display">
  <umi-option value="grid" checked>Show grid</umi-option>
</umi-options-menu>`,
          attributes: [
            attr("value", "string", '""', "Option identifier."),
            attr(
              "label",
              "string",
              "text content",
              "Optional displayed label; falls back to trimmed text, then the menu uses value.",
            ),
            bool(
              "checked",
              "Checked only for an empty attribute or the string true.",
            ),
          ],
          notes:
            "Use as a child of umi-options-menu. The option hides itself when connected.",
          styling:
            "Nonvisual data element; no shadow parts or CSS custom properties.",
        },
        {
          name: "umi-tip-rotator",
          purpose: "Rotate through instructional tips.",
          importName: "umi-tip-rotator",
          example: `<umi-tip-rotator tip-delay="0" detail-delay="0">
  <umi-tip focus-on="Universal time" explanation="Everyone shares the same umi value."></umi-tip>
  <umi-tip focus-on="Local context" explanation="Longitude changes the local presentation."></umi-tip>
</umi-tip-rotator>`,
          attributes: [
            attr(
              "interval",
              "number (ms)",
              "12000",
              "Time between tips; positive values are clamped to at least 1000 ms.",
            ),
            attr(
              "tip-delay",
              "number (ms)",
              "2000",
              "Delay before showing focus text; nonnegative.",
              "tipDelay",
            ),
            attr(
              "detail-delay",
              "number (ms)",
              "3000",
              "Delay after focus text before showing explanation; nonnegative.",
              "detailDelay",
            ),
            attr(
              "storage-key",
              "string or unset",
              "unset",
              "Optional localStorage key for the current index.",
              "storageKey",
            ),
            dark(),
          ],
          properties:
            "storageKey is string | null. Other properties use the types shown above.",
          notes:
            "Importing the rotator also registers umi-tip. Tip text is inserted as HTML; use trusted or sanitized content. A dark-mode change is applied when the tip is next refreshed.",
          styling:
            "Provide sufficient host height for the absolutely positioned tip text. Dark mode uses dark. No shadow parts or CSS custom properties.",
          accessibility:
            "Tips rotate and animate automatically without a pause control, reduced-motion handling, or live-region announcements. Provide a static alternative where needed.",
        },
        {
          name: "umi-tip",
          purpose: "Nonvisual focus and explanation for a tip rotator.",
          importName: "umi-tip",
          example: `<umi-tip-rotator>
  <umi-tip focus-on="Umi" explanation="One umi is four minutes."></umi-tip>
</umi-tip-rotator>`,
          attributes: [
            attr("focus-on", "HTML string", '""', "Focus text.", "focusOn"),
            attr("explanation", "HTML string", '""', "Explanation text."),
          ],
          event:
            "umi-tip-change — an observed attribute changes; detail: null; bubbles: yes; composed: yes.",
          notes:
            "The example also requires the umi-tip-rotator entry, which registers umi-tip. The rotator inserts both fields as HTML; do not pass untrusted content without sanitizing it.",
          styling: "Data element; no shadow parts or CSS custom properties.",
        },
        {
          name: "umi-demo-bouncing-clock",
          purpose: "Full-page animated clock demonstration.",
          importName: "umi-demo-bouncing-clock",
          example: `<umi-demo-bouncing-clock dark></umi-demo-bouncing-clock>`,
          attributes: [dark()],
          styling:
            "Designed as a viewport-sized demo. Supports dark and the --clock-background-image custom property; no shadow parts.",
          accessibility:
            "Includes a fullscreen button with an accessible label. Its moving clock and interactive children inherit the limitations described above.",
        },
        {
          name: "umi-demo-world-map",
          purpose: "Integrated map demonstration with controls and tips.",
          importName: "umi-demo-world-map",
          example: `<umi-demo-world-map></umi-demo-world-map>`,
          attributes: [],
          styling:
            "Flex host fills its container; provide a height. No shadow parts or component-specific CSS custom properties.",
          accessibility:
            "Uses the map, explorer, menu and tips described above; their interaction and labeling limitations also apply here.",
        },
      ],
    },
  ];
