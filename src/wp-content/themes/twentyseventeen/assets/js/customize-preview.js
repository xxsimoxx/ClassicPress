/**
 * File customize-preview.js.
 *
 * Instantly live-update customizer settings in the preview for improved user experience.
 */

/* global twentyseventeenCustomizerPreview */

(function( $ ) {
	var controlsOrigin = new URL( twentyseventeenCustomizerPreview.controlsUrl ).origin;

	document.addEventListener( 'DOMContentLoaded', function() {
		if ( window.parent !== window ) {
			window.addEventListener( 'message', function( event ) {
				if ( event.source !== window.parent || event.origin !== controlsOrigin ||
					! event.data || event.data.type !== 'twentyseventeen-section-highlight' ||
					! twentyseventeenCustomizerPreview.context.frontPage ) {
					return;
				}

				document.body.classList.toggle( 'highlight-front-sections', event.data.expanded === true );
				if ( event.data.expanded === true ) {
					$.scrollTo( $( '#panel1' ), {
						duration: window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ? 0 : 600,
						offset: { top: -70 } // Account for the sticky menu.
					} );
				}
			} );

			window.parent.postMessage( {
				type: 'twentyseventeen-preview-ready',
				frontPage: twentyseventeenCustomizerPreview.context.frontPage,
				layout: twentyseventeenCustomizerPreview.context.layout
			}, controlsOrigin );
		}

		// Site title and description.
		wp.customize( 'blogname', function( value ) {
			value.bind( function( to ) {
				$( '.site-title a' ).text( to );
			});
		});
		wp.customize( 'blogdescription', function( value ) {
			value.bind( function( to ) {
				$( '.site-description' ).text( to );
			});
		});

		// Header text color.
		wp.customize( 'header_textcolor', function( value ) {
			value.bind( function( to ) {
				if ( 'blank' === to ) {
					$( '.site-title, .site-description' ).css({
						clip: 'rect(1px, 1px, 1px, 1px)',
						position: 'absolute'
					});
					// Add class for different logo styles if title and description are hidden.
					$( 'body' ).addClass( 'title-tagline-hidden' );
				} else {

					// Check if the text color has been removed and use default colors in theme stylesheet.
					if ( ! to.length ) {
						$( '#twentyseventeen-custom-header-styles' ).remove();
					}
					$( '.site-title, .site-description' ).css({
						clip: 'auto',
						position: 'relative'
					});
					$( '.site-branding, .site-branding a, .site-description, .site-description a' ).css({
						color: to
					});
					// Add class for different logo styles if title and description are visible.
					$( 'body' ).removeClass( 'title-tagline-hidden' );
				}
			});
		});

		// Color scheme.
		wp.customize( 'colorscheme', function( value ) {
			value.bind( function( to ) {

				// Update color body class.
				$( 'body' )
					.removeClass( 'colors-light colors-dark colors-custom' )
					.addClass( 'colors-' + to );
			});
		});

		// Custom color hue.
		wp.customize( 'colorscheme_hue', function( value ) {
			value.bind( function( to ) {

				// Update custom color CSS.
				var style = $( '#custom-theme-colors' ),
					hue = style.data( 'hue' ),
					css = style.html();

				// Equivalent to css.replaceAll, with hue followed by comma to prevent values with units from being changed.
				if ( typeof css !== 'string' ) {
					return;
				}
				css = css.split( hue + ',' ).join( to + ',' );
				style.html( css ).data( 'hue', to );
			});
		});

		// Page layouts.
		wp.customize( 'page_layout', function( value ) {
			value.bind( function( to ) {
				if ( 'one-column' === to ) {
					$( 'body' ).addClass( 'page-one-column' ).removeClass( 'page-two-column' );
				} else {
					$( 'body' ).removeClass( 'page-one-column' ).addClass( 'page-two-column' );
				}
			} );
		} );

		// Read the rendered header after a partial refresh, which may bypass setting callbacks.
		wp.customize.selectiveRefresh.bind( 'partial-content-rendered', function( placement ) {
			var container = $( placement.container );

			if ( container.is( '#wp-custom-header' ) ) {
				$( document.body ).toggleClass( 'has-header-image', container.find( 'img' ).length > 0 );

				if ( ! container.find( 'video, iframe' ).length ) {
					$( document.body ).removeClass( 'has-header-video' );
				}
			}
		} );
	} );
} )( jQuery );
