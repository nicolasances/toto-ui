/** Like `tome`: shadcn style colors, one of them (`foreground`) used as a bare `var()` while the CSS holds an HSL triple. */
module.exports = {
    content: ['./components/**/*.tsx'],
    theme: {
        extend: {
            colors: { foreground: 'var(--foreground)', primary: 'hsl(var(--primary))' },
        },
    },
}
