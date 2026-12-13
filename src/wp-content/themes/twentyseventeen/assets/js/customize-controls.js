/**
 * Update theme controls and synchronize front page section highlighting.
 */

/* global twentyseventeenCustomizerControls */

(function() {
	var optionsId = 'sub-accordion-section-theme_options',
		preview,
		previewOrigin,
		previewContext,
		expanded,
		updateTimer;

	function updateControls() {
		var scheme = document.querySelector( '#customize-control-colorscheme input:checked' ),
			hue = document.getElementById( 'customize-control-colorscheme_hue' ),
			options = document.getElementById( optionsId ),
			isExpanded = !! options && ( options.classList.contains( 'open' ) ||
				( window.location.hash === '#' + optionsId && options.style.display === 'block' ) );

		if ( scheme && hue ) {
			var display = scheme.value === 'custom' ? '' : 'none';
			if ( hue.style.display !== display ) {
				hue.style.display = display;
			}
		}

		if ( options && previewContext ) {
			options.querySelectorAll( '#customize-control-page_layout, [id^="customize-control-panel_"]' ).forEach( function( control ) {
				var active = control.id === 'customize-control-page_layout' ? previewContext.layout : previewContext.frontPage;
				control.hidden = ! active;
			} );
		}

		if ( preview && expanded !== isExpanded ) {
			expanded = isExpanded;
			preview.postMessage( { type: 'twentyseventeen-section-highlight', expanded: expanded }, previewOrigin );
		}
	}

	function scheduleUpdate() {
		if ( ! updateTimer ) {
			updateTimer = window.setTimeout( function() {
				updateTimer = null;
				updateControls();
			} );
		}
	}

	window.addEventListener( 'message', function( event ) {
		if ( ! event.data || event.data.type !== 'twentyseventeen-preview-ready' ||
			! Array.from( document.querySelectorAll( '#customize-preview iframe' ) ).some( function( frame ) {
				return frame.contentWindow === event.source;
			} ) || ! twentyseventeenCustomizerControls.previewUrls.some( function( url ) {
				return new URL( url, window.location.href ).origin === event.origin;
			} ) ) {
			return;
		}

		preview = event.source;
		previewOrigin = event.origin;
		previewContext = event.data;
		expanded = undefined;
		scheduleUpdate();
	} );

	document.addEventListener( 'DOMContentLoaded', function() {
		var controls = document.getElementById( 'customize-theme-controls' );

		if ( ! controls ) {
			return;
		}

		document.addEventListener( 'change', function( event ) {
			if ( event.target.name === '_customize-radio-colorscheme' ) {
				scheduleUpdate();
			}
		}, true );
		window.addEventListener( 'hashchange', scheduleUpdate );

		// The controls can be inserted or moved after the page is initialized.
		new MutationObserver( scheduleUpdate ).observe( controls, {
			childList: true,
			subtree: true,
			attributes: true,
			attributeFilter: [ 'class', 'style' ]
		} );
		updateControls();
	} );
})();
