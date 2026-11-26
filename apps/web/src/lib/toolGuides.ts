import type { ToolDefinition } from '@600tools/tool-registry';

export interface ToolGuide {
  useCase: string;
  steps: [string, string, string];
}

const SLUG_GUIDES: Record<string, ToolGuide> = {
  'color-picker': {
    useCase: 'Pick, convert, and inspect exact colors from your screen, uploaded images, or sliders with instant WCAG contrast checks and palette harmonies.',
    steps: [
      'Use the Screen Eyedropper, Native Picker, or HSL/RGB sliders (or upload an image in the Image Eyedropper tab).',
      'Inspect live HEX, RGB, HSL, HSV, CMYK, CSS variable, and Tailwind formats plus WCAG AA/AAA contrast ratios.',
      'Click Copy on any color format or Pin swatches to save your palette.'
    ],
  },
  'color-palette': {
    useCase: 'Extract dominant color palettes from photos or generate balanced UI harmonies, tints, and shades in one click.',
    steps: [
      'Pick a base color or switch to the Image Eyedropper & Palette tab to upload an image.',
      'Explore generated Complementary, Analogous, Triadic, and Monochromatic harmonies or Tints & Shades.',
      'Click any swatch to inspect its codes or export the extracted palette as JSON.'
    ],
  },
  'a1c': {
    useCase: 'Convert your HbA1c lab percentage into Estimated Average Glucose (eAG) in mg/dL and mmol/L to understand 3-month blood sugar control.',
    steps: [
      'Enter your HbA1c percentage in the Primary Value field (e.g., 6.5).',
      'View your calculated eAG in both mg/dL and mmol/L along with the clinical range.',
      'Copy or download the summary for your personal health log.'
    ],
  },
  'blood-pressure': {
    useCase: 'Classify systolic and diastolic blood pressure readings into AHA categories and calculate Mean Arterial Pressure (MAP).',
    steps: [
      'Enter your Systolic (top) reading in Primary Value and Diastolic (bottom) reading in Secondary Value.',
      'Review the blood pressure classification, pulse pressure, and MAP immediately.',
      'Adjust values to compare readings over time.'
    ],
  },
  'merger': {
    useCase: 'Combine multiple audio tracks into a single seamless WAV file with per-track volume, trim controls, crossfades, and normalization.',
    steps: [
      'Drop or select two or more audio files (MP3, WAV, OGG, M4A) into the track queue.',
      'Adjust each track’s start/end trim, volume, solo/audition, and crossfade or silence gap.',
      'Click Merge Tracks & Export WAV to render and download your combined audio locally.'
    ],
  },
  'merge': {
    useCase: 'Join multiple video clips sequentially in-browser with ordering controls and instant WebM export without uploading files.',
    steps: [
      'Select two or more video files (MP4, WebM, MOV) and arrange their playback order.',
      'Click Merge Videos to stitch the clips sequentially via on-device canvas recording.',
      'Preview the merged video and download it directly to your device.'
    ],
  },
  'merge-pdf': {
    useCase: 'Combine multiple PDF documents in custom order with optional per-file page ranges completely offline in your browser.',
    steps: [
      'Upload two or more PDF files and use the Up/Down buttons to set the exact merge order.',
      'Optionally specify page ranges per PDF (e.g., "all" or "1-3, 5").',
      'Click Process PDF to merge and download your combined PDF document.'
    ],
  },
};

export function getToolGuide(tool: ToolDefinition): ToolGuide {
  const s = tool.slug.toLowerCase();
  if (SLUG_GUIDES[s]) return SLUG_GUIDES[s]!;

  // Category & Engine tailored guides
  if (tool.engineId === 'game-engine') {
    return {
      useCase: `Play ${tool.name} directly in your browser with instant controls, local score tracking, and zero ads or network lag.`,
      steps: [
        `Start ${tool.name} using the on-screen Start/Reset button or keyboard/mouse controls.`,
        'Follow the live score and status indicators inside the game board.',
        'Click Reset or Play Again anytime to beat your personal best.'
      ],
    };
  }

  if (tool.engineId === 'audio-video-engine') {
    const mediaType = tool.category === 'video' ? 'video' : 'audio';
    return {
      useCase: `Process ${mediaType} with ${tool.name} 100% locally using Web Audio and Canvas/MediaRecorder APIs—your media never leaves your device.`,
      steps: [
        `Upload or record your ${mediaType} file(s) in the workbench below.`,
        `Configure the ${tool.name.toLowerCase()} parameters (trim, speed, gain, format, or filters).`,
        'Click Process / Export to preview the result and download it locally.'
      ],
    };
  }

  if (tool.engineId === 'image-canvas') {
    return {
      useCase: `Run ${tool.name} locally in browser memory via HTML5 Canvas with automatic EXIF metadata stripping and zero server uploads.`,
      steps: [
        'Drag & drop or choose an image file (PNG, JPG, WebP, SVG, AVIF) from your device.',
        'Adjust output quality, max width, or format options if needed.',
        'Click Process Image to preview the output and download it immediately.'
      ],
    };
  }

  if (tool.engineId.startsWith('pdf-') || tool.engineId === 'images-to-pdf') {
    return {
      useCase: `Handle ${tool.name} securely on your own device using client-side PDF-Lib processing—ideal for confidential documents.`,
      steps: [
        'Select one or more PDF or image files from your computer.',
        'Configure page selection, rotation, watermark, or ordering options.',
        'Click Process PDF to generate and download your updated document.'
      ],
    };
  }

  if (tool.engineId === 'interactive-utility') {
    return {
      useCase: `Use ${tool.name} as an instant, interactive browser workspace with live previews, local persistence, and one-click copy/export.`,
      steps: [
        'Enter your items, settings, or parameters in the interactive panel below.',
        'Interact with the live controls or preview canvas in real time.',
        'Copy generated code/results or save your state directly.'
      ],
    };
  }

  if (tool.category === 'calculator' || tool.category === 'math' || ['emi-calc', 'sip-calc', 'gst-calc', 'percentage-calc', 'bmi-calc', 'bmr-calc', 'compound-interest', 'ppf-calc', 'break-even', 'saas-metrics', 'hra-calc'].includes(tool.engineId)) {
    return {
      useCase: `Calculate accurate ${tool.name} results instantly using verified formulas—ideal for planning, comparisons, and quick checks.`,
      steps: [
        'Enter your numbers in the input fields (or click Load Example to test with sample values).',
        'Review the real-time breakdown and formula output below.',
        'Click Copy or Download to save the calculation summary.'
      ],
    };
  }

  if (tool.category === 'developer' || tool.category === 'security' || tool.category === 'web') {
    return {
      useCase: `Run ${tool.name} privately in your browser for formatting, validation, encoding, or security auditing without exposing data to external servers.`,
      steps: [
        'Paste your code, payload, URL, or configuration into the input box (or click Load Example).',
        'Click Run (or edit live) to inspect the formatted, validated, or transformed output.',
        'Use Copy or Download to grab the ready-to-use result.'
      ],
    };
  }

  if (tool.category === 'business') {
    return {
      useCase: `Generate or calculate ${tool.name} locally in seconds for client work, compliance, invoicing, or operational planning.`,
      steps: [
        'Fill in your company, client, or numeric details in the fields below.',
        'Click Run to generate the structured document or financial breakdown.',
        'Copy or download the output directly for immediate use.'
      ],
    };
  }

  return {
    useCase: `${tool.name} helps you process and transform data quickly inside your browser with zero server uploads and instant output.`,
    steps: [
      'Provide your input text, numbers, or file in the workbench below (or click Load Example).',
      'Adjust any available options and click Run to compute the result.',
      'Copy or download your finished output in one click.'
    ],
  };
}
