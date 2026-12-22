/** Tailwind sert seulement à la mise en page des composants (grilles, flex, espacements).
    L'identité visuelle de chaque thème est dans src/themes/<id>/theme.css. */
export default {content: ['./index.html', './src/**/*.{ts,tsx}'], theme: {extend: {}}, plugins: [], corePlugins: {preflight: false}};
