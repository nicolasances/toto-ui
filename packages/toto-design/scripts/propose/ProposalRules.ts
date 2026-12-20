/** The steps of a full color ramp. */
const RAMP_STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']

/** The groups semantic colors are named by role in (F03 decision 16). */
const COLOR_ROLE_GROUPS = ['text', 'surface', 'border', 'feedback', 'state']

/** The only colors that have an alpha scale. */
const ALPHA_COLORS = ['black', 'white']

/** A rule the proposal breaks. */
export interface RuleViolation {
    token: string       // The token the rule is about: the hue for a ramp.
    message: string     // What is wrong and what the rule asks for.
}

/** Checks that a proposal follows the token rules of F03: full ramps, black and white alpha only, role-based names, onSurfaces on the tokens that carry text or focus. Only the first cell of a table row is read, as that is where a proposal names the token it defines. */
export class ProposalRules {

    /**
     * Lists every rule the proposal breaks.
     *
     * @param {string} proposal - The text of tokens-proposal.md.
     *
     * @returns {RuleViolation[]} The violations, empty when the proposal follows the rules.
     */
    violations(proposal: string): RuleViolation[] {

        const rows = this.tableRows(proposal)
        const tokens = rows.map(row => row.token)

        return [
            ...this.rampGaps(tokens),
            ...this.coloredAlphas(tokens),
            ...this.unknownRoleGroups(tokens),
            ...this.missingOnSurfaces(rows),
        ]
    }

    /** The table rows whose first cell is one backticked color token. */
    private tableRows(proposal: string): { token: string; line: string }[] {

        const rows: { token: string; line: string }[] = []

        for (const line of proposal.split('\n')) {
            const match = line.match(/^\|\s*`(color\.[^`\s]+)`/)

            if (match) rows.push({ token: match[1], line })
        }

        return rows
    }

    /** A hue that is named with some steps but not all of them. */
    private rampGaps(tokens: string[]): RuleViolation[] {

        const stepsByHue = new Map<string, Set<string>>()

        for (const token of tokens) {
            const match = token.match(/^color\.([a-z]+)\.(\d+)$/)

            if (!match) continue

            stepsByHue.set(match[1], (stepsByHue.get(match[1]) ?? new Set()).add(match[2]))
        }

        return [...stepsByHue.entries()].flatMap(([hue, steps]) => {
            const missing = RAMP_STEPS.filter(step => !steps.has(step))

            return missing.length === 0 ? [] : [{ token: `color.${hue}`, message: `color.${hue} is a ramp with gaps: missing ${missing.join(', ')}. Ramps are 50-950 in full.` }]
        })
    }

    /** An alpha primitive of a color other than black and white. */
    private coloredAlphas(tokens: string[]): RuleViolation[] {

        return tokens
            .filter(token => /^color\.[a-z0-9-]+-a\d+$/.test(token))
            .filter(token => !ALPHA_COLORS.some(color => token.startsWith(`color.${color}-a`)))
            .map(token => ({ token, message: `${token} is a colored alpha. Only black-aN and white-aN exist as alpha primitives.` }))
    }

    /** A semantic color that is not in one of the role groups. */
    private unknownRoleGroups(tokens: string[]): RuleViolation[] {

        return tokens
            .filter(token => /^color\.[a-z-]+\.[a-z][a-z0-9.-]*$/.test(token))
            .filter(token => !COLOR_ROLE_GROUPS.includes(token.split('.')[1]))
            .filter(token => !/^color\.(?:black|white)-/.test(token))
            .map(token => ({ token, message: `${token} is not named by role. Semantic colors are in ${COLOR_ROLE_GROUPS.join(', ')}.` }))
    }

    /** A token that carries text or focus and does not say which surfaces it is used on. */
    private missingOnSurfaces(rows: { token: string; line: string }[]): RuleViolation[] {

        return rows
            .filter(row => /^color\.text\.|^color\.feedback\.[a-z]+\.fg$|^color\.border\.focus/.test(row.token))
            .filter(row => !/`surface\.|`color\.surface\.|none declared/.test(row.line))
            .map(row => ({ token: row.token, message: `${row.token} carries text or focus and has no onSurfaces: list the surfaces it is used on, or write "none declared".` }))
    }
}
