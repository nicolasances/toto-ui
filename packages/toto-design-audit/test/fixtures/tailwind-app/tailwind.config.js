/** Overrides the default scale like `tome` does: `text-base` is 12px, not 16px. */
module.exports = {
    content: ['./components/**/*.tsx', './node_modules/fake-ui/dist/**/*.js'],
    theme: {
        extend: {
            colors: { primary: 'hsl(var(--primary))' },
            fontSize: { base: ['12px', '16px'] },
        },
    },
}
