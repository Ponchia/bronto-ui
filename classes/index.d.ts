/** @ponchia/ui — GENERATED from classes/index.js by scripts/gen-dts.mjs.
 *  Do not edit by hand; run `npm run dts:build`. Drift-checked in CI. */

// Mirrors clsx's permissive input: `number`/`boolean` accepted so the
// idiomatic React `reactNode && 'cls'` guard (where the node may be 0 or
// '') type-checks. The runtime `cx` skips every falsy value regardless.
export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | readonly ClassValue[];

/** The flat registry of every class @ponchia/ui defines (literal). */
export declare const cls: {
  readonly scrollRegion: 'ui-scroll-region';
  readonly commandDialog: 'ui-command-dialog';
  readonly button: 'ui-button';
  readonly buttonGhost: 'ui-button--ghost';
  readonly buttonSubtle: 'ui-button--subtle';
  readonly buttonDanger: 'ui-button--danger';
  readonly buttonIcon: 'ui-button--icon';
  readonly buttonSm: 'ui-button--sm';
  readonly buttonLg: 'ui-button--lg';
  readonly buttonDense: 'ui-button--dense';
  readonly buttonLabel: 'ui-button__label';
  readonly card: 'ui-card';
  readonly cardHead: 'ui-card__head';
  readonly cardAccent: 'ui-card--accent';
  readonly cardInteractive: 'ui-card--interactive';
  readonly stat: 'ui-stat';
  readonly statgrid: 'ui-statgrid';
  readonly statLabel: 'ui-stat__label';
  readonly statValue: 'ui-stat__value';
  readonly statDelta: 'ui-stat__delta';
  readonly num: 'ui-num';
  readonly numPos: 'ui-num--pos';
  readonly numNeg: 'ui-num--neg';
  readonly numMuted: 'ui-num--muted';
  readonly delta: 'ui-delta';
  readonly deltaUp: 'ui-delta--up';
  readonly deltaDown: 'ui-delta--down';
  readonly deltaFlat: 'ui-delta--flat';
  readonly deltaInvert: 'ui-delta--invert';
  readonly badge: 'ui-badge';
  readonly badgeAccent: 'ui-badge--accent';
  readonly badgeSuccess: 'ui-badge--success';
  readonly badgeWarning: 'ui-badge--warning';
  readonly badgeDanger: 'ui-badge--danger';
  readonly badgeInfo: 'ui-badge--info';
  readonly badgeMuted: 'ui-badge--muted';
  readonly badgeDot: 'ui-badge--dot';
  readonly chip: 'ui-chip';
  readonly chipAccent: 'ui-chip--accent';
  readonly chipDense: 'ui-chip--dense';
  readonly link: 'ui-link';
  readonly linkArrow: 'ui-link--arrow';
  readonly linkCta: 'ui-link--cta';
  readonly keyValue: 'ui-key-value';
  readonly row: 'ui-row';
  readonly rowTitle: 'ui-row__title';
  readonly rowMeta: 'ui-row__meta';
  readonly rowMark: 'ui-row__mark';
  readonly rowStacked: 'ui-row--stacked';
  readonly rowRuled: 'ui-row--ruled';
  readonly emptyState: 'ui-empty-state';
  readonly emptyStateInvite: 'ui-empty-state--invite';
  readonly emptyStateGlyph: 'ui-empty-state__glyph';
  readonly emptyStateLead: 'ui-empty-state__lead';
  readonly emptyStateHint: 'ui-empty-state__hint';
  readonly dot: 'ui-dot';
  readonly dotAccent: 'ui-dot--accent';
  readonly dotSuccess: 'ui-dot--success';
  readonly dotWarning: 'ui-dot--warning';
  readonly dotDanger: 'ui-dot--danger';
  readonly dotInfo: 'ui-dot--info';
  readonly dotLive: 'ui-dot--live';
  readonly dotgrid: 'ui-dotgrid';
  readonly dotgridAccent: 'ui-dotgrid--accent';
  readonly dotgridDense: 'ui-dotgrid--dense';
  readonly dotmatrix: 'ui-dotmatrix';
  readonly dotmatrixCell: 'ui-dotmatrix__cell';
  readonly dotmatrixCellHot: 'ui-dotmatrix__cell--hot';
  readonly dotmatrixCellAccent: 'ui-dotmatrix__cell--accent';
  readonly dotmatrixReveal: 'ui-dotmatrix--reveal';
  readonly dotmatrixPulse: 'ui-dotmatrix--pulse';
  readonly icon: 'ui-icon';
  readonly dotfield: 'ui-dotfield';
  readonly dotrule: 'ui-dotrule';
  readonly dotbar: 'ui-dotbar';
  readonly dotbarIndeterminate: 'ui-dotbar--indeterminate';
  readonly dotloader: 'ui-dotloader';
  readonly dotspinner: 'ui-dotspinner';
  readonly dotspinnerSm: 'ui-dotspinner--sm';
  readonly dotspinnerLg: 'ui-dotspinner--lg';
  readonly waffle: 'ui-waffle';
  readonly activity: 'ui-activity';
  readonly level: 'ui-level';
  readonly levelWarn: 'ui-level--warn';
  readonly levelDanger: 'ui-level--danger';
  readonly dotgauge: 'ui-dotgauge';
  readonly readout: 'ui-readout';
  readonly readoutSpacer: 'ui-readout__spacer';
  readonly halftone: 'ui-halftone';
  readonly dotfit: 'ui-dotfit';
  readonly field: 'ui-field';
  readonly label: 'ui-label';
  readonly input: 'ui-input';
  readonly select: 'ui-select';
  readonly selectSm: 'ui-select--sm';
  readonly textarea: 'ui-textarea';
  readonly search: 'ui-search';
  readonly check: 'ui-check';
  readonly switch: 'ui-switch';
  readonly switchTrack: 'ui-switch__track';
  readonly switchThumb: 'ui-switch__thumb';
  readonly hint: 'ui-hint';
  readonly hintError: 'ui-hint--error';
  readonly inputGroup: 'ui-input-group';
  readonly inputGroupAddon: 'ui-input-group__addon';
  readonly inputIcon: 'ui-input-icon';
  readonly inputIconSlot: 'ui-input-icon__icon';
  readonly inputIconEnd: 'ui-input-icon--end';
  readonly file: 'ui-file';
  readonly range: 'ui-range';
  readonly errorSummary: 'ui-error-summary';
  readonly errorSummaryTitle: 'ui-error-summary__title';
  readonly errorSummaryList: 'ui-error-summary__list';
  readonly alert: 'ui-alert';
  readonly alertTitle: 'ui-alert__title';
  readonly alertBody: 'ui-alert__body';
  readonly alertClose: 'ui-alert__close';
  readonly alertAccent: 'ui-alert--accent';
  readonly alertSuccess: 'ui-alert--success';
  readonly alertWarning: 'ui-alert--warning';
  readonly alertDanger: 'ui-alert--danger';
  readonly alertInfo: 'ui-alert--info';
  readonly alertBand: 'ui-alert--band';
  readonly bodyState: 'ui-body-state';
  readonly bodyStateError: 'ui-body-state--error';
  readonly bodyStateStale: 'ui-body-state--stale';
  readonly toastStack: 'ui-toast-stack';
  readonly toastStackAssertive: 'ui-toast-stack--assertive';
  readonly toast: 'ui-toast';
  readonly toastTitle: 'ui-toast__title';
  readonly toastClose: 'ui-toast__close';
  readonly toastAccent: 'ui-toast--accent';
  readonly toastSuccess: 'ui-toast--success';
  readonly toastWarning: 'ui-toast--warning';
  readonly toastDanger: 'ui-toast--danger';
  readonly toastInfo: 'ui-toast--info';
  readonly tooltip: 'ui-tooltip';
  readonly tooltipBubble: 'ui-tooltip__bubble';
  readonly popover: 'ui-popover';
  readonly progress: 'ui-progress';
  readonly progressBar: 'ui-progress__bar';
  readonly progressIndeterminate: 'ui-progress--indeterminate';
  readonly meter: 'ui-meter';
  readonly meterFill: 'ui-meter__fill';
  readonly meterRow: 'ui-meter__row';
  readonly meterLabel: 'ui-meter__label';
  readonly meterValue: 'ui-meter__value';
  readonly meterAccent: 'ui-meter--accent';
  readonly meterSuccess: 'ui-meter--success';
  readonly meterWarning: 'ui-meter--warning';
  readonly meterDanger: 'ui-meter--danger';
  readonly meterInfo: 'ui-meter--info';
  readonly steps: 'ui-steps';
  readonly stepsItem: 'ui-steps__item';
  readonly stepsItemDone: 'ui-steps__item--done';
  readonly modal: 'ui-modal';
  readonly modalHead: 'ui-modal__head';
  readonly modalTitle: 'ui-modal__title';
  readonly modalBody: 'ui-modal__body';
  readonly modalFoot: 'ui-modal__foot';
  readonly modalClose: 'ui-modal__close';
  readonly modalDrawer: 'ui-modal--drawer';
  readonly menuHost: 'ui-menu-host';
  readonly menu: 'ui-menu';
  readonly menuDropdown: 'ui-menu--dropdown';
  readonly menuAtPointer: 'ui-menu--at-pointer';
  readonly menuLabel: 'ui-menu__label';
  readonly menuItem: 'ui-menu__item';
  readonly menuSep: 'ui-menu__sep';
  readonly combobox: 'ui-combobox';
  readonly comboboxInput: 'ui-combobox__input';
  readonly comboboxList: 'ui-combobox__list';
  readonly comboboxOption: 'ui-combobox__option';
  readonly comboboxEmpty: 'ui-combobox__empty';
  readonly lightbox: 'ui-lightbox';
  readonly lightboxClose: 'ui-lightbox__close';
  readonly tabs: 'ui-tabs';
  readonly tabsList: 'ui-tabs__list';
  readonly tab: 'ui-tab';
  readonly tabsPanel: 'ui-tabs__panel';
  readonly accordion: 'ui-accordion';
  readonly accordionItem: 'ui-accordion__item';
  readonly accordionSummary: 'ui-accordion__summary';
  readonly accordionBody: 'ui-accordion__body';
  readonly segmented: 'ui-segmented';
  readonly segmentedOption: 'ui-segmented__option';
  readonly breadcrumb: 'ui-breadcrumb';
  readonly breadcrumbItem: 'ui-breadcrumb__item';
  readonly pagination: 'ui-pagination';
  readonly paginationItem: 'ui-pagination__item';
  readonly avatar: 'ui-avatar';
  readonly avatarSm: 'ui-avatar--sm';
  readonly avatarLg: 'ui-avatar--lg';
  readonly avatarGroup: 'ui-avatar-group';
  readonly carousel: 'ui-carousel';
  readonly carouselStage: 'ui-carousel__stage';
  readonly carouselViewport: 'ui-carousel__viewport';
  readonly carouselSlide: 'ui-carousel__slide';
  readonly carouselPrev: 'ui-carousel__prev';
  readonly carouselNext: 'ui-carousel__next';
  readonly carouselStatus: 'ui-carousel__status';
  readonly carouselThumbs: 'ui-carousel__thumbs';
  readonly carouselThumb: 'ui-carousel__thumb';
  readonly table: 'ui-table';
  readonly tableDense: 'ui-table--dense';
  readonly tableComfortable: 'ui-table--comfortable';
  readonly tableLined: 'ui-table--lined';
  readonly tableBreakAnywhere: 'ui-table--break-anywhere';
  readonly tableWrap: 'ui-table-wrap';
  readonly tableLoading: 'ui-table-wrap--loading';
  readonly tableEmpty: 'ui-table__empty';
  readonly tableSort: 'ui-table__sort';
  readonly tableSelect: 'ui-table__select';
  readonly tableToolbar: 'ui-table__toolbar';
  readonly tableSelectable: 'ui-table--selectable';
  readonly panel: 'ui-panel';
  readonly panelHead: 'ui-panel__head';
  readonly surface: 'ui-surface';
  readonly stack: 'ui-stack';
  readonly cluster: 'ui-cluster';
  readonly clusterBetween: 'ui-cluster--between';
  readonly grid: 'ui-grid';
  readonly sidebar: 'ui-sidebar';
  readonly switcher: 'ui-switcher';
  readonly center: 'ui-center';
  readonly ratio: 'ui-ratio';
  readonly cq: 'ui-cq';
  readonly divider: 'ui-divider';
  readonly status: 'ui-status';
  readonly eyebrow: 'ui-eyebrow';
  readonly eyebrowMuted: 'ui-eyebrow--muted';
  readonly eyebrowSm: 'ui-eyebrow--sm';
  readonly eyebrowCaps: 'ui-eyebrow--caps';
  readonly eyebrowMono: 'ui-eyebrow--mono';
  readonly prose: 'ui-prose';
  readonly proseCompact: 'ui-prose--compact';
  readonly proseBlocks: 'ui-prose--blocks';
  readonly quote: 'ui-quote';
  readonly quoteCite: 'ui-quote__cite';
  readonly container: 'ui-container';
  readonly containerNarrow: 'ui-container--narrow';
  readonly containerWide: 'ui-container--wide';
  readonly skiplink: 'ui-skiplink';
  readonly siteheader: 'ui-siteheader';
  readonly siteheaderSticky: 'ui-siteheader--sticky';
  readonly siteheaderBrand: 'ui-siteheader__brand';
  readonly siteheaderActions: 'ui-siteheader__actions';
  readonly pagehead: 'ui-pagehead';
  readonly pageheadTitle: 'ui-pagehead__title';
  readonly pageheadActions: 'ui-pagehead__actions';
  readonly sitenav: 'ui-sitenav';
  readonly sitemenu: 'ui-sitemenu';
  readonly sitemenuPanel: 'ui-sitemenu__panel';
  readonly sitefooter: 'ui-sitefooter';
  readonly sitefooterLinks: 'ui-sitefooter__links';
  readonly tags: 'ui-tags';
  readonly tag: 'ui-tag';
  readonly tagAccent: 'ui-tag--accent';
  readonly meta: 'ui-meta';
  readonly metaItem: 'ui-meta__item';
  readonly timeline: 'ui-timeline';
  readonly timelineItem: 'ui-timeline__item';
  readonly timelineTime: 'ui-timeline__time';
  readonly report: 'ui-report';
  readonly reportCompact: 'ui-report--compact';
  readonly reportNumbered: 'ui-report--numbered';
  readonly reportCover: 'ui-report__cover';
  readonly reportCoverCompact: 'ui-report__cover--compact';
  readonly reportHead: 'ui-report__head';
  readonly reportTitle: 'ui-report__title';
  readonly reportSubtitle: 'ui-report__subtitle';
  readonly reportMeta: 'ui-report__meta';
  readonly reportToc: 'ui-report__toc';
  readonly reportSummary: 'ui-report__summary';
  readonly reportDecision: 'ui-report__decision';
  readonly reportDecisionKicker: 'ui-report__decision-kicker';
  readonly reportDecisionTitle: 'ui-report__decision-title';
  readonly reportDecisionBody: 'ui-report__decision-body';
  readonly reportDecisionMeta: 'ui-report__decision-meta';
  readonly reportDecisionGrid: 'ui-report__decision-grid';
  readonly reportDecisionItem: 'ui-report__decision-item';
  readonly reportDecisionLabel: 'ui-report__decision-label';
  readonly reportDecisionValue: 'ui-report__decision-value';
  readonly reportSection: 'ui-report__section';
  readonly reportSectionUnnumbered: 'ui-report__section--unnumbered';
  readonly reportSectionHead: 'ui-report__section-head';
  readonly reportFinding: 'ui-report__finding';
  readonly reportFindingCritical: 'ui-report__finding--critical';
  readonly reportFindingMajor: 'ui-report__finding--major';
  readonly reportFindingMinor: 'ui-report__finding--minor';
  readonly reportFindingResolved: 'ui-report__finding--resolved';
  readonly reportFindingTitle: 'ui-report__finding-title';
  readonly reportFindingClaim: 'ui-report__finding-claim';
  readonly reportFindingImpact: 'ui-report__finding-impact';
  readonly reportFindingRemediation: 'ui-report__finding-remediation';
  readonly reportFindingEvidence: 'ui-report__finding-evidence';
  readonly reportFindingCaveat: 'ui-report__finding-caveat';
  readonly reportEvidence: 'ui-report__evidence';
  readonly reportFigure: 'ui-report__figure';
  readonly reportCaption: 'ui-report__caption';
  readonly reportSources: 'ui-report__sources';
  readonly reportAppendix: 'ui-report__appendix';
  readonly reportFootnotes: 'ui-report__footnotes';
  readonly reportActions: 'ui-report__actions';
  readonly reportAction: 'ui-report__action';
  readonly reportActionStatus: 'ui-report__action-status';
  readonly reportActionTitle: 'ui-report__action-title';
  readonly reportActionOwner: 'ui-report__action-owner';
  readonly reportActionDue: 'ui-report__action-due';
  readonly reportActionPriority: 'ui-report__action-priority';
  readonly reportActionCriteria: 'ui-report__action-criteria';
  readonly reportActionSource: 'ui-report__action-source';
  readonly claim: 'ui-claim';
  readonly claimSupported: 'ui-claim--supported';
  readonly claimPartial: 'ui-claim--partial';
  readonly claimDisputed: 'ui-claim--disputed';
  readonly claimUnsupported: 'ui-claim--unsupported';
  readonly claimUnknown: 'ui-claim--unknown';
  readonly claimStatement: 'ui-claim__statement';
  readonly claimStatus: 'ui-claim__status';
  readonly claimScope: 'ui-claim__scope';
  readonly claimBasis: 'ui-claim__basis';
  readonly claimLimits: 'ui-claim__limits';
  readonly claimRefs: 'ui-claim__refs';
  readonly claimCaveat: 'ui-claim__caveat';
  readonly evidenceGrid: 'ui-evidence-grid';
  readonly evidenceLedger: 'ui-evidence-ledger';
  readonly evidenceItem: 'ui-evidence-item';
  readonly evidenceItemTitle: 'ui-evidence-item__title';
  readonly evidenceItemMeta: 'ui-evidence-item__meta';
  readonly evidenceItemBody: 'ui-evidence-item__body';
  readonly evidenceItemKind: 'ui-evidence-item__kind';
  readonly evidenceItemMethod: 'ui-evidence-item__method';
  readonly evidenceItemWindow: 'ui-evidence-item__window';
  readonly evidenceItemValue: 'ui-evidence-item__value';
  readonly evidenceItemSource: 'ui-evidence-item__source';
  readonly evidenceItemCaveat: 'ui-evidence-item__caveat';
  readonly compare: 'ui-compare';
  readonly compare2up: 'ui-compare--2up';
  readonly compareCol: 'ui-compare__col';
  readonly compareHead: 'ui-compare__head';
  readonly figure: 'ui-figure';
  readonly figureCaption: 'ui-figure__caption';
  readonly figureBody: 'ui-figure__body';
  readonly figureBodyKeyRight: 'ui-figure__body--key-right';
  readonly figureStage: 'ui-figure__stage';
  readonly figureMedia: 'ui-figure__media';
  readonly figureOverlay: 'ui-figure__overlay';
  readonly figureKey: 'ui-figure__key';
  readonly figureData: 'ui-figure__data';
  readonly legend: 'ui-legend';
  readonly legendVertical: 'ui-legend--vertical';
  readonly legendCompact: 'ui-legend--compact';
  readonly legendGradient: 'ui-legend--gradient';
  readonly legendDiverging: 'ui-legend--diverging';
  readonly legendThreshold: 'ui-legend--threshold';
  readonly legendWithValues: 'ui-legend--with-values';
  readonly legendInteractive: 'ui-legend--interactive';
  readonly legendTitle: 'ui-legend__title';
  readonly legendItem: 'ui-legend__item';
  readonly legendSwatch: 'ui-legend__swatch';
  readonly legendSwatchCircle: 'ui-legend__swatch--circle';
  readonly legendSwatchLine: 'ui-legend__swatch--line';
  readonly legendSwatch1: 'ui-legend__swatch--1';
  readonly legendSwatch2: 'ui-legend__swatch--2';
  readonly legendSwatch3: 'ui-legend__swatch--3';
  readonly legendSwatch4: 'ui-legend__swatch--4';
  readonly legendSwatch5: 'ui-legend__swatch--5';
  readonly legendSwatch6: 'ui-legend__swatch--6';
  readonly legendSwatch7: 'ui-legend__swatch--7';
  readonly legendSwatch8: 'ui-legend__swatch--8';
  readonly legendSymbol: 'ui-legend__symbol';
  readonly legendLabel: 'ui-legend__label';
  readonly legendValue: 'ui-legend__value';
  readonly legendCaption: 'ui-legend__caption';
  readonly legendTrack: 'ui-legend__track';
  readonly legendTicks: 'ui-legend__ticks';
  readonly legendTick: 'ui-legend__tick';
  readonly discussion: 'ui-discussion';
  readonly discussionHeader: 'ui-discussion__header';
  readonly discussionActions: 'ui-discussion__actions';
  readonly discussionQuote: 'ui-discussion__quote';
  readonly discussionMessages: 'ui-discussion__messages';
  readonly discussionList: 'ui-discussion__list';
  readonly discussionMessage: 'ui-discussion__message';
  readonly discussionMeta: 'ui-discussion__meta';
  readonly discussionHint: 'ui-discussion__hint';
  readonly discussionState: 'ui-discussion__state';
  readonly discussionItem: 'ui-discussion__item';
  readonly discussionComposer: 'ui-discussion__composer';
  readonly annotation: 'ui-annotation';
  readonly annotationSubject: 'ui-annotation__subject';
  readonly annotationConnector: 'ui-annotation__connector';
  readonly annotationConnectorEnd: 'ui-annotation__connector-end';
  readonly annotationNote: 'ui-annotation__note';
  readonly annotationNoteLine: 'ui-annotation__note-line';
  readonly annotationTitle: 'ui-annotation__title';
  readonly annotationLabel: 'ui-annotation__label';
  readonly annotationBadge: 'ui-annotation__badge';
  readonly annotationLabelVariant: 'ui-annotation--label';
  readonly annotationCallout: 'ui-annotation--callout';
  readonly annotationElbow: 'ui-annotation--elbow';
  readonly annotationCurve: 'ui-annotation--curve';
  readonly annotationCircle: 'ui-annotation--circle';
  readonly annotationRect: 'ui-annotation--rect';
  readonly annotationThreshold: 'ui-annotation--threshold';
  readonly annotationBadgeVariant: 'ui-annotation--badge';
  readonly annotationBracket: 'ui-annotation--bracket';
  readonly annotationBand: 'ui-annotation--band';
  readonly annotationSlope: 'ui-annotation--slope';
  readonly annotationCompare: 'ui-annotation--compare';
  readonly annotationCluster: 'ui-annotation--cluster';
  readonly annotationAxis: 'ui-annotation--axis';
  readonly annotationTimeline: 'ui-annotation--timeline';
  readonly annotationEvidence: 'ui-annotation--evidence';
  readonly annotationAccent: 'ui-annotation--accent';
  readonly annotationMuted: 'ui-annotation--muted';
  readonly annotationSuccess: 'ui-annotation--success';
  readonly annotationWarning: 'ui-annotation--warning';
  readonly annotationDanger: 'ui-annotation--danger';
  readonly annotationInfo: 'ui-annotation--info';
  readonly annotationDraw: 'ui-annotation--draw';
  readonly annotationPulse: 'ui-annotation--pulse';
  readonly annotationReveal: 'ui-annotation--reveal';
  readonly annotationFocus: 'ui-annotation--focus';
  readonly mark: 'ui-mark';
  readonly markAccent: 'ui-mark--accent';
  readonly markSuccess: 'ui-mark--success';
  readonly markWarning: 'ui-mark--warning';
  readonly markDanger: 'ui-mark--danger';
  readonly markInfo: 'ui-mark--info';
  readonly markMuted: 'ui-mark--muted';
  readonly markUnderline: 'ui-mark--underline';
  readonly markBox: 'ui-mark--box';
  readonly markStrike: 'ui-mark--strike';
  readonly markDraw: 'ui-mark--draw';
  readonly bracketNote: 'ui-bracket-note';
  readonly bracketNoteLabel: 'ui-bracket-note__label';
  readonly bracketNoteAccent: 'ui-bracket-note--accent';
  readonly bracketNoteSuccess: 'ui-bracket-note--success';
  readonly bracketNoteWarning: 'ui-bracket-note--warning';
  readonly bracketNoteDanger: 'ui-bracket-note--danger';
  readonly bracketNoteInfo: 'ui-bracket-note--info';
  readonly connector: 'ui-connector';
  readonly connectorPath: 'ui-connector__path';
  readonly connectorEnd: 'ui-connector__end';
  readonly connectorDashed: 'ui-connector--dashed';
  readonly connectorAccent: 'ui-connector--accent';
  readonly connectorMuted: 'ui-connector--muted';
  readonly connectorSuccess: 'ui-connector--success';
  readonly connectorWarning: 'ui-connector--warning';
  readonly connectorDanger: 'ui-connector--danger';
  readonly connectorInfo: 'ui-connector--info';
  readonly connectorDraw: 'ui-connector--draw';
  readonly spotlight: 'ui-spotlight';
  readonly spotlightHole: 'ui-spotlight__hole';
  readonly spotlightRing: 'ui-spotlight--ring';
  readonly tourNote: 'ui-tour-note';
  readonly tourNoteStep: 'ui-tour-note__step';
  readonly tourNoteTitle: 'ui-tour-note__title';
  readonly tourNoteBody: 'ui-tour-note__body';
  readonly tourNoteActions: 'ui-tour-note__actions';
  readonly crosshair: 'ui-crosshair';
  readonly crosshairMuted: 'ui-crosshair--muted';
  readonly crosshairLine: 'ui-crosshair__line';
  readonly crosshairLineX: 'ui-crosshair__line--x';
  readonly crosshairLineY: 'ui-crosshair__line--y';
  readonly crosshairBadge: 'ui-crosshair__badge';
  readonly sel: 'ui-sel';
  readonly selOn: 'ui-sel--on';
  readonly selOff: 'ui-sel--off';
  readonly selMaybe: 'ui-sel--maybe';
  readonly citation: 'ui-citation';
  readonly citationChip: 'ui-citation--chip';
  readonly sourceList: 'ui-source-list';
  readonly sourceListItem: 'ui-source-list__item';
  readonly sourceCard: 'ui-source-card';
  readonly sourceCardTitle: 'ui-source-card__title';
  readonly sourceCardOrigin: 'ui-source-card__origin';
  readonly sourceCardTime: 'ui-source-card__time';
  readonly sourceCardExcerpt: 'ui-source-card__excerpt';
  readonly sourceCardActions: 'ui-source-card__actions';
  readonly provenance: 'ui-provenance';
  readonly provenanceItem: 'ui-provenance__item';
  readonly src: 'ui-src';
  readonly srcVerified: 'ui-src--verified';
  readonly srcUnverified: 'ui-src--unverified';
  readonly srcGenerated: 'ui-src--generated';
  readonly srcReviewed: 'ui-src--reviewed';
  readonly srcStale: 'ui-src--stale';
  readonly srcConflict: 'ui-src--conflict';
  readonly interval: 'ui-interval';
  readonly intervalTrack: 'ui-interval__track';
  readonly intervalRange: 'ui-interval__range';
  readonly intervalPoint: 'ui-interval__point';
  readonly intervalLabel: 'ui-interval__label';
  readonly intervalBounds: 'ui-interval__bounds';
  readonly clamp: 'ui-clamp';
  readonly clampBody: 'ui-clamp__body';
  readonly clampToggle: 'ui-clamp__toggle';
  readonly clampControl: 'ui-clamp__control';
  readonly clampMore: 'ui-clamp__more';
  readonly clampLess: 'ui-clamp__less';
  readonly highlights: 'ui-highlights';
  readonly diff: 'ui-diff';
  readonly diffSplit: 'ui-diff--split';
  readonly diffPane: 'ui-diff__pane';
  readonly diffHunk: 'ui-diff__hunk';
  readonly diffHead: 'ui-diff__head';
  readonly diffRow: 'ui-diff__row';
  readonly diffRowAdd: 'ui-diff__row--add';
  readonly diffRowRemove: 'ui-diff__row--remove';
  readonly diffRowContext: 'ui-diff__row--context';
  readonly diffLn: 'ui-diff__ln';
  readonly diffCode: 'ui-diff__code';
  readonly code: 'ui-code';
  readonly codeNumbered: 'ui-code--numbered';
  readonly codeHead: 'ui-code__head';
  readonly codeBody: 'ui-code__body';
  readonly codeLine: 'ui-code__line';
  readonly codeLineAdd: 'ui-code__line--add';
  readonly codeLineRemove: 'ui-code__line--remove';
  readonly codeLineHl: 'ui-code__line--hl';
  readonly spark: 'ui-spark';
  readonly sparkDots: 'ui-spark--dots';
  readonly sparkBar: 'ui-spark__bar';
  readonly sparkBarAccent: 'ui-spark__bar--accent';
  readonly sparkBarPos: 'ui-spark__bar--pos';
  readonly sparkBarNeg: 'ui-spark__bar--neg';
  readonly sidenote: 'ui-sidenote';
  readonly marginnote: 'ui-marginnote';
  readonly sidenoteRef: 'ui-sidenote__ref';
  readonly textref: 'ui-textref';
  readonly bullet: 'ui-bullet';
  readonly bulletMeasure: 'ui-bullet__measure';
  readonly bulletMeasureAccent: 'ui-bullet__measure--accent';
  readonly bulletMeasurePos: 'ui-bullet__measure--pos';
  readonly bulletMeasureNeg: 'ui-bullet__measure--neg';
  readonly bulletTarget: 'ui-bullet__target';
  readonly bulletLabel: 'ui-bullet__label';
  readonly term: 'ui-term';
  readonly def: 'ui-def';
  readonly glossary: 'ui-glossary';
  readonly glossaryTerm: 'ui-glossary__term';
  readonly glossaryDef: 'ui-glossary__def';
  readonly toc: 'ui-toc';
  readonly tocTitle: 'ui-toc__title';
  readonly tocList: 'ui-toc__list';
  readonly tocLink: 'ui-toc__link';
  readonly tree: 'ui-tree';
  readonly treeBranch: 'ui-tree__branch';
  readonly treeLeaf: 'ui-tree__leaf';
  readonly treeSummary: 'ui-tree__summary';
  readonly treeLabel: 'ui-tree__label';
  readonly state: 'ui-state';
  readonly stateLabel: 'ui-state__label';
  readonly stateDetail: 'ui-state__detail';
  readonly stateBusy: 'ui-state--busy';
  readonly stateSaving: 'ui-state--saving';
  readonly stateSaved: 'ui-state--saved';
  readonly stateQueued: 'ui-state--queued';
  readonly stateOffline: 'ui-state--offline';
  readonly stateStale: 'ui-state--stale';
  readonly stateConflict: 'ui-state--conflict';
  readonly stateError: 'ui-state--error';
  readonly stateLocked: 'ui-state--locked';
  readonly stateReviewed: 'ui-state--reviewed';
  readonly stateNeedsReview: 'ui-state--needs-review';
  readonly syncbar: 'ui-syncbar';
  readonly job: 'ui-job';
  readonly jobHead: 'ui-job__head';
  readonly jobTitle: 'ui-job__title';
  readonly jobMeta: 'ui-job__meta';
  readonly jobBody: 'ui-job__body';
  readonly jobProgress: 'ui-job__progress';
  readonly jobBar: 'ui-job__bar';
  readonly jobActions: 'ui-job__actions';
  readonly jobCompact: 'ui-job--compact';
  readonly jobQueued: 'ui-job--queued';
  readonly jobRunning: 'ui-job--running';
  readonly jobBlocked: 'ui-job--blocked';
  readonly jobFailed: 'ui-job--failed';
  readonly jobComplete: 'ui-job--complete';
  readonly severity: 'ui-severity';
  readonly severityDot: 'ui-severity-dot';
  readonly severityRow: 'ui-severity-row';
  readonly severityRowTitle: 'ui-severity-row__title';
  readonly severityRowMeta: 'ui-severity-row__meta';
  readonly severityTone: 'ui-severity-tone';
  readonly timestrip: 'ui-timestrip';
  readonly timestripAxis: 'ui-timestrip__axis';
  readonly timestripNow: 'ui-timestrip__now';
  readonly timestripEvent: 'ui-timestrip__event';
  readonly generated: 'ui-generated';
  readonly generatedLabel: 'ui-generated__label';
  readonly originLabel: 'ui-origin-label';
  readonly originLabelAi: 'ui-origin-label--ai';
  readonly reasoning: 'ui-reasoning';
  readonly reasoningBody: 'ui-reasoning__body';
  readonly toolLog: 'ui-tool-log';
  readonly toolCall: 'ui-tool-call';
  readonly toolCallName: 'ui-tool-call__name';
  readonly toolCallStatus: 'ui-tool-call__status';
  readonly toolCallBody: 'ui-tool-call__body';
  readonly inspector: 'ui-inspector';
  readonly inspectorHead: 'ui-inspector__head';
  readonly inspectorBody: 'ui-inspector__body';
  readonly toolstrip: 'ui-toolstrip';
  readonly toolstripFloating: 'ui-toolstrip--floating';
  readonly toolstripCompact: 'ui-toolstrip--compact';
  readonly toolstripPane: 'ui-toolstrip--pane';
  readonly toolstripAnchored: 'ui-toolstrip--anchored';
  readonly toolstripAnchorBlockStart: 'ui-toolstrip--anchor-block-start';
  readonly toolstripAnchorBlockEnd: 'ui-toolstrip--anchor-block-end';
  readonly toolstripBrand: 'ui-toolstrip__brand';
  readonly toolstripContext: 'ui-toolstrip__context';
  readonly toolstripGroup: 'ui-toolstrip__group';
  readonly toolstripActions: 'ui-toolstrip__actions';
  readonly toolstripFill: 'ui-toolstrip__fill';
  readonly toolstripSearch: 'ui-toolstrip__search';
  readonly pane: 'ui-pane';
  readonly paneHead: 'ui-pane__head';
  readonly paneTitle: 'ui-pane__title';
  readonly paneTitleInput: 'ui-pane__title-input';
  readonly paneActions: 'ui-pane__actions';
  readonly paneBody: 'ui-pane__body';
  readonly segmentedButtons: 'ui-segmented-buttons';
  readonly segmentedButtonsButton: 'ui-segmented-buttons__button';
  readonly property: 'ui-property';
  readonly propertyLabel: 'ui-property__label';
  readonly propertyValue: 'ui-property__value';
  readonly selectionbar: 'ui-selectionbar';
  readonly selectionbarCount: 'ui-selectionbar__count';
  readonly selectionbarActions: 'ui-selectionbar__actions';
  readonly selectionbarAnchored: 'ui-selectionbar--anchored';
  readonly selectionbarAnchorBlockStart: 'ui-selectionbar--anchor-block-start';
  readonly selectionbarAnchorBlockEnd: 'ui-selectionbar--anchor-block-end';
  readonly splitter: 'ui-splitter';
  readonly splitterVertical: 'ui-splitter--vertical';
  readonly splitterHorizontal: 'ui-splitter--horizontal';
  readonly splitterPane: 'ui-splitter__pane';
  readonly splitterHandle: 'ui-splitter__handle';
  readonly command: 'ui-command';
  readonly commandInput: 'ui-command__input';
  readonly commandList: 'ui-command__list';
  readonly commandGroup: 'ui-command__group';
  readonly commandItem: 'ui-command__item';
  readonly commandShortcut: 'ui-command__shortcut';
  readonly commandMeta: 'ui-command__meta';
  readonly commandEmpty: 'ui-command__empty';
  readonly printOnly: 'ui-print-only';
  readonly screenOnly: 'ui-screen-only';
  readonly breakBefore: 'ui-break-before';
  readonly breakAfter: 'ui-break-after';
  readonly keep: 'ui-keep';
  readonly printExact: 'ui-print-exact';
  readonly kbd: 'ui-kbd';
  readonly shortcut: 'ui-shortcut';
  readonly shortcutSep: 'ui-shortcut__sep';
  readonly display: 'ui-display';
  readonly mono: 'ui-mono';
  readonly muted: 'ui-muted';
  readonly visuallyHidden: 'ui-visually-hidden';
  readonly reveal: 'ui-reveal';
  readonly stagger: 'ui-stagger';
  readonly staggerAuto: 'ui-stagger--auto';
  readonly matrix: 'ui-matrix';
  readonly skeleton: 'ui-skeleton';
  readonly spinner: 'ui-spinner';
  readonly caret: 'ui-caret';
  readonly animateIn: 'ui-animate-in';
  readonly animateFade: 'ui-animate-fade';
  readonly animateDot: 'ui-animate-dot';
  readonly animateMatrix: 'ui-animate-matrix';
  readonly scrollProgress: 'ui-scroll-progress';
  readonly scrollReveal: 'ui-scroll-reveal';
  readonly vt: 'ui-vt';
  readonly appShell: 'ui-app-shell';
  readonly appShellFull: 'ui-app-shell--full';
  readonly appRail: 'ui-app-rail';
  readonly appRailBrand: 'ui-app-rail__brand';
  readonly appRailFoot: 'ui-app-rail__foot';
  readonly appRailAccount: 'ui-app-rail__account';
  readonly appTopbar: 'ui-app-topbar';
  readonly appTopbarTitle: 'ui-app-topbar__title';
  readonly appToolbar: 'ui-app-toolbar';
  readonly appToolbarGroup: 'ui-app-toolbar__group';
  readonly appNav: 'ui-app-nav';
  readonly appNavSection: 'ui-app-nav__section';
  readonly appMain: 'ui-app-main';
  readonly appContent: 'ui-app-content';
  readonly appPanel: 'ui-app-panel';
  readonly appPanelHead: 'ui-app-panel__head';
  readonly appPanelTitle: 'ui-app-panel__title';
  readonly appMetrics: 'ui-app-metrics';
  readonly appMetric: 'ui-app-metric';
  readonly appMetricLabel: 'ui-app-metric__label';
  readonly appMetricValue: 'ui-app-metric__value';
  readonly appMetricDelta: 'ui-app-metric__delta';
  readonly appEmptyState: 'ui-app-empty-state';
  readonly themetoggleButton: 'ui-themetoggle__button';
  readonly themetogglePrefix: 'ui-themetoggle__prefix';
  readonly themetoggleLabel: 'ui-themetoggle__label';
  readonly themetoggleTrack: 'ui-themetoggle__track';
  readonly themetoggleThumb: 'ui-themetoggle__thumb';
};

/** classnames-style joiner: skips falsy, flattens arrays. */
export declare function cx(...parts: readonly ClassValue[]): string;

export interface ButtonOpts {
  variant?: 'ghost' | 'subtle' | 'danger';
  icon?: boolean;
  size?: 'sm' | 'lg' | 'dense';
}
export interface EmptyStateOpts {
  invite?: boolean;
}
export interface BodyStateOpts {
  /** Omit for empty and loading (mark a loading region aria-busy). */
  state?: 'error' | 'stale';
}
export interface ToolstripOpts {
  variant?: 'floating' | 'compact' | 'pane';
  anchor?: 'block-start' | 'block-end';
}
export interface SelectionbarOpts {
  anchor?: 'block-start' | 'block-end';
}
export interface CardOpts {
  accent?: boolean;
  interactive?: boolean;
}
export interface BadgeOpts {
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'muted';
  dot?: boolean;
}
export interface NumOpts {
  tone?: 'pos' | 'neg' | 'muted';
}
export interface DeltaOpts {
  /** Trend direction — sets the arrow glyph and the conventional tone. */
  dir?: 'up' | 'down' | 'flat';
  /** Swap only the tone when `up` is the bad direction (latency, error rate, cost). */
  invert?: boolean;
}
export interface CompareOpts {
  /** Pin exactly two equal columns (hard before/after) instead of the auto-fitting set. */
  cols?: 2;
}
export interface ReportFindingOpts {
  /** Severity/status band. Pair with an author-written label; tone is not the only signal. */
  severity?: 'critical' | 'major' | 'minor' | 'resolved';
}
export interface ClaimOpts {
  /** Evidence status. Pair with written status text; tone is only a scanning aid. */
  status?: 'supported' | 'partial' | 'disputed' | 'unsupported' | 'unknown';
}
export interface ChipOpts {
  accent?: boolean;
  dense?: boolean;
}
export interface LinkOpts {
  arrow?: boolean;
  cta?: boolean;
}
export interface DotOpts {
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info';
  live?: boolean;
}
export interface DotgridOpts {
  accent?: boolean;
  dense?: boolean;
}
export interface TableOpts {
  density?: 'dense' | 'comfortable';
  lined?: boolean;
  breakAnywhere?: boolean;
}
export interface EyebrowOpts {
  muted?: boolean;
  sm?: boolean;
  /** Capitals on the wide tracking step: a label that names a region. */
  caps?: boolean;
  /** The mono face: a label over data, code or a readout. */
  mono?: boolean;
}
export interface HintOpts {
  error?: boolean;
}
export interface ClusterOpts {
  between?: boolean;
}
export interface StaggerOpts {
  auto?: boolean;
}
export type Tone = 'accent' | 'success' | 'warning' | 'danger' | 'info';
export interface AlertOpts {
  tone?: Tone;
  band?: boolean;
}
export interface ToastOpts {
  tone?: Tone;
}
export interface ProgressOpts {
  indeterminate?: boolean;
}
export interface MeterOpts {
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info';
}
export interface DotspinnerOpts {
  size?: 'sm' | 'lg';
}
export interface DotbarOpts {
  indeterminate?: boolean;
}
export interface ModalOpts {
  drawer?: boolean;
}
export interface TabOpts {
  active?: boolean;
}
export interface AvatarOpts {
  size?: 'sm' | 'lg';
}
export interface ProseOpts {
  compact?: boolean;
  blocks?: boolean;
}
export interface ContainerOpts {
  narrow?: boolean;
  wide?: boolean;
}
export interface TagOpts {
  accent?: boolean;
}
export interface InputIconOpts {
  /** Place the icon at the inline-end instead of the start. */
  end?: boolean;
}
export interface LegendOpts {
  /** Stack entries vertically instead of the wrapping inline row. */
  orient?: 'vertical';
  /** Continuous colour ramp (`gradient`) or binned `threshold` key. Omit for the categorical default. */
  type?: 'gradient' | 'threshold';
  /** Use the 7-stop diverging ramp instead of the sequential one (gradient type). */
  diverging?: boolean;
  compact?: boolean;
  /** Align a trailing `__value` column across rows. */
  withValues?: boolean;
  /** Entries are `<button aria-pressed>` toggles (pair with behaviors/legend.js). */
  interactive?: boolean;
}
export interface LegendItemOpts {
  /** Host-set inactive state. Equivalent to `[aria-pressed="false"]` on an interactive entry. */
  inactive?: boolean;
}
export interface LegendSwatchOpts {
  /** Categorical palette series 1–8 — sets the matching `--chart-N` colour. */
  series?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  shape?: 'circle' | 'line';
}
export interface AnnotationOpts {
  variant?: 'label' | 'callout' | 'elbow' | 'curve' | 'circle' | 'rect' | 'threshold' | 'badge' | 'bracket' | 'band' | 'slope' | 'compare' | 'cluster' | 'axis' | 'timeline' | 'evidence';
  tone?: 'accent' | 'muted' | 'success' | 'warning' | 'danger' | 'info';
  motion?: 'draw' | 'pulse' | 'reveal' | 'focus';
}
export interface MarkOpts {
  /** How the mark is drawn. Omit for the highlight fill. */
  style?: 'underline' | 'box' | 'strike';
  /** `accent` is the rationed accent; status tones for status-bearing emphasis; `muted` for de-emphasis. */
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'muted';
  /** Draw-on highlight sweep (respects `prefers-reduced-motion`). */
  motion?: 'draw';
}
export interface BracketNoteOpts {
  tone?: 'accent' | 'success' | 'warning' | 'danger' | 'info';
}
export interface ConnectorOpts {
  tone?: 'accent' | 'muted' | 'success' | 'warning' | 'danger' | 'info';
  dashed?: boolean;
  /** Stroke the line in once (respects `prefers-reduced-motion`). */
  motion?: 'draw';
}
export interface SpotlightOpts {
  /** Add a ring around the cutout. */
  ring?: boolean;
}
export interface CrosshairOpts {
  /** A subtler, neutral crosshair instead of the accent. */
  muted?: boolean;
}
export interface SelOpts {
  /** Selection emphasis: `on` (selected), `off` (excluded), `maybe` (live-brush candidate). */
  state?: 'on' | 'off' | 'maybe';
}
/** Trust state for the source/citation/provenance layer. Pair with an author-written label — never colour alone. */
export type SrcState = 'verified' | 'unverified' | 'generated' | 'reviewed' | 'stale' | 'conflict';
export interface CitationOpts {
  /** Render as a named-source pill (leading tone dot) instead of an inline `[n]` reference. */
  chip?: boolean;
  state?: SrcState;
}
export interface SourceOpts {
  /** Sets the source card's tone border. */
  state?: SrcState;
}
export interface ProvenanceOpts {
  /** Sets the provenance item's tone dot. */
  state?: SrcState;
}
/** Canonical lifecycle state — sets the tone; pair with the canonical label (see docs/state.md). */
export type LifecycleState =
  | 'saving'
  | 'saved'
  | 'queued'
  | 'offline'
  | 'stale'
  | 'conflict'
  | 'error'
  | 'locked'
  | 'reviewed'
  | 'needs-review';
export interface StateOpts {
  state?: LifecycleState;
  /** Pulse the indicator for an in-progress state (saving / syncing / retrying). Reduced-motion-safe. */
  busy?: boolean;
}
export type JobState = 'queued' | 'running' | 'blocked' | 'failed' | 'complete';
export interface JobOpts {
  /** Persistent background-job state. Pair with written status text; tone is only a scanning aid. */
  state?: JobState;
  compact?: boolean;
}
export interface OriginLabelOpts {
  /** Accent-tint the label for AI/model-generated origin (vs a neutral tag). */
  ai?: boolean;
}
export interface DiffOpts {
  /** Two side-by-side `.ui-diff__pane` columns (old | new) instead of the unified view. */
  split?: boolean;
}
export interface DiffRowOpts {
  /** The host-classified change kind — sets the tint and the +/− gutter glyph. */
  change?: 'add' | 'remove' | 'context';
}
export interface CodeOpts {
  /** Show the line-number gutter (counts each `.ui-code__line`). */
  numbered?: boolean;
}
export interface CodeLineOpts {
  /** The host-classified line state — `hl` is a neutral highlight, not a change.
   *  `remove` matches `ui.diffRow`'s verb (was `del`) so the two change-review
   *  surfaces share one vocabulary. */
  change?: 'add' | 'remove' | 'hl';
}
export interface SparkBarOpts {
  /** Emphasise / tone a single bar. The meaning must still be in the spark's aria-label. */
  tone?: 'accent' | 'pos' | 'neg';
}
export interface BulletMeasureOpts {
  /** Emphasise / tone the measure bar. The meaning must still be in the bullet's aria-label. */
  tone?: 'accent' | 'pos' | 'neg';
}

export interface Ui {
  button(opts?: ButtonOpts): string;
  card(opts?: CardOpts): string;
  badge(opts?: BadgeOpts): string;
  num(opts?: NumOpts): string;
  delta(opts?: DeltaOpts): string;
  compare(opts?: CompareOpts): string;
  reportFinding(opts?: ReportFindingOpts): string;
  claim(opts?: ClaimOpts): string;
  chip(opts?: ChipOpts): string;
  link(opts?: LinkOpts): string;
  dot(opts?: DotOpts): string;
  dotgrid(opts?: DotgridOpts): string;
  table(opts?: TableOpts): string;
  eyebrow(opts?: EyebrowOpts): string;
  hint(opts?: HintOpts): string;
  cluster(opts?: ClusterOpts): string;
  stagger(opts?: StaggerOpts): string;
  alert(opts?: AlertOpts): string;
  toast(opts?: ToastOpts): string;
  progress(opts?: ProgressOpts): string;
  meter(opts?: MeterOpts): string;
  dotspinner(opts?: DotspinnerOpts): string;
  dotbar(opts?: DotbarOpts): string;
  modal(opts?: ModalOpts): string;
  tab(opts?: TabOpts): string;
  avatar(opts?: AvatarOpts): string;
  prose(opts?: ProseOpts): string;
  container(opts?: ContainerOpts): string;
  tag(opts?: TagOpts): string;
  inputIcon(opts?: InputIconOpts): string;
  legend(opts?: LegendOpts): string;
  legendItem(opts?: LegendItemOpts): string;
  legendSwatch(opts?: LegendSwatchOpts): string;
  annotation(opts?: AnnotationOpts): string;
  mark(opts?: MarkOpts): string;
  bracketNote(opts?: BracketNoteOpts): string;
  connector(opts?: ConnectorOpts): string;
  spotlight(opts?: SpotlightOpts): string;
  crosshair(opts?: CrosshairOpts): string;
  sel(opts?: SelOpts): string;
  citation(opts?: CitationOpts): string;
  source(opts?: SourceOpts): string;
  provenance(opts?: ProvenanceOpts): string;
  diff(opts?: DiffOpts): string;
  diffRow(opts?: DiffRowOpts): string;
  code(opts?: CodeOpts): string;
  codeLine(opts?: CodeLineOpts): string;
  sparkBar(opts?: SparkBarOpts): string;
  bulletMeasure(opts?: BulletMeasureOpts): string;
  state(opts?: StateOpts): string;
  job(opts?: JobOpts): string;
  originLabel(opts?: OriginLabelOpts): string;
  emptyState(opts?: EmptyStateOpts): string;
  bodyState(opts?: BodyStateOpts): string;
  toolstrip(opts?: ToolstripOpts): string;
  selectionbar(opts?: SelectionbarOpts): string;
}

export declare const ui: Ui;
export default ui;

/** The canonical severity ladder, worst to best. `unknown` is deliberately not
 *  a member: it means "not measured", not "nearly ok". */
export declare const SEVERITY_LEVELS: readonly ['critical', 'error', 'warning', 'notice', 'ok'];

export type SeverityLevel = (typeof SEVERITY_LEVELS)[number];

/** Bundles `data-level` with the severity class so the attribute that carries
 *  the meaning cannot be forgotten. An unrecognised level resolves to
 *  `'unknown'`, which paints the neutral tone. */
export declare function severity(
  level: SeverityLevel | (string & {}) | null | undefined,
  opts?: { part?: 'chip' | 'dot' | 'row' | 'tone' },
): { class: string; 'data-level': string };

/** Min/max for the value-bearing fills; defaults to 0–100. */
export interface ValueRangeOpts {
  min?: number;
  max?: number;
}
/** ARIA + style bundle to spread onto a `ui-meter`/`ui-progress` host. */
export interface ValueAttrs {
  role: 'meter' | 'progressbar';
  'aria-valuenow': number;
  'aria-valuemin': number;
  'aria-valuemax': number;
  style: { '--value': number };
}
export interface MeterValueAttrs extends ValueAttrs {
  role: 'meter';
}
export interface ProgressValueAttrs extends ValueAttrs {
  role: 'progressbar';
}
export interface IndeterminateProgressAttrs {
  role: 'progressbar';
  'aria-busy': 'true';
}
export interface Attrs {
  meter(value: number, opts?: ValueRangeOpts): MeterValueAttrs;
  progress(value: number, opts?: ValueRangeOpts): ProgressValueAttrs;
  progress(value?: undefined, opts?: ValueRangeOpts): IndeterminateProgressAttrs;
  dotbar(value: number, opts?: ValueRangeOpts): ProgressValueAttrs;
  dotbar(value?: undefined, opts?: ValueRangeOpts): IndeterminateProgressAttrs;
}
/** Set the painted value AND its ARIA together so they cannot drift. */
export declare const attrs: Attrs;
