import { ColorCluster, DuplicateGroup, Inventory, SCALE_KINDS, ScaleKind, ScaleStep, VALUE_KINDS, ValueEntry, ValueKind } from '../model/inventory.js'

const KIND_TITLES: Record<ValueKind, string> = {
    color: 'Color',
    fontSize: 'Font size',
    fontWeight: 'Font weight',
    fontFamily: 'Font family',
    lineHeight: 'Line height',
    spacing: 'Spacing',
    size: 'Size',
    radius: 'Radius',
    border: 'Border',
    shadow: 'Shadow',
    opacity: 'Opacity',
    zIndex: 'Z-index',
    breakpoint: 'Breakpoint',
    transitionDuration: 'Transition duration',
}

/** Renders the inventory as the readable `report.md`. */
export class ReportRenderer {

    /**
     * Renders the report: the Tailwind status, the problems, the color clusters, a table per value kind, a sorted scale per size kind, then the components, CSS variables, class names, the values from dependencies and the unresolved list.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The markdown report.
     */
    render(inventory: Inventory): string {

        const sections = [
            '# Design audit report',
            'Generated from `inventory.json`. Counts are the number of places a value is used. Values are normalized: the same value written with different case or spacing is counted once. Clusters and scales are suggestions to read: no value is merged or removed.',
            this.renderTailwind(inventory),
            this.renderProblems(inventory),
            this.renderColorClusters(inventory),
            ...VALUE_KINDS.map(kind => this.renderKind(kind, inventory.values[kind])),
            ...SCALE_KINDS.map(kind => this.renderScale(kind, inventory.scales[kind])),
            this.renderComponents(inventory),
            this.renderCssVariables(inventory),
            this.renderClassNames(inventory),
            this.renderDependencies(inventory),
            this.renderUnresolved(inventory),
        ]

        return sections.join('\n\n') + '\n'
    }

    /**
     * Renders the component candidates as a table, then the groups of similar names.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The section.
     */
    private renderComponents(inventory: Inventory): string {

        const { candidates, duplicateGroups } = inventory.components
        const title = `## Components (${candidates.length})`

        if (candidates.length === 0) return `${title}\n\nNone found.`

        const intro = 'Components defined in the app, imported from `toto-react` or in the shadcn `ui` folder, sorted by the number of files that import them. Groups of similar names are leads to look at: only names are compared.'
        const rows = candidates.map(candidate => `| ${code(candidate.name)} | ${candidate.source} | ${candidate.file ? code(candidate.file) : '—'} | ${candidate.importCount} |`)
        const table = ['| Component | Source | File | Imported by (files) |', '| --- | --- | --- | --- |', ...rows].join('\n')

        return [title, intro, table, this.renderDuplicateGroups(duplicateGroups)].join('\n\n')
    }

    /**
     * Renders the groups of components with similar names.
     *
     * @param {DuplicateGroup[]} groups - The groups.
     *
     * @returns {string} The subsection.
     */
    private renderDuplicateGroups(groups: DuplicateGroup[]): string {

        const title = `### Likely duplicates (${groups.length})`

        if (groups.length === 0) return `${title}\n\nNone found.`

        const items = groups.map(group => `- **${group.key}**: ${group.members.map(member => `${member.source} ${code(member.name)}${member.file ? ` (${code(member.file)})` : ''}`).join(', ')}`)

        return [title, '', ...items].join('\n')
    }

    /**
     * Renders the problems found in the declarations.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The section.
     */
    private renderProblems(inventory: Inventory): string {

        const title = `## Problems (${inventory.problems.length})`

        if (inventory.problems.length === 0) return `${title}\n\nNone found.`

        const items = inventory.problems.map(problem => `- **${problem.kind}** ${code(problem.subject)} — ${code(`${problem.file}:${problem.line}`)} — ${problem.explanation}`)

        return [title, '', ...items].join('\n')
    }

    /**
     * Renders the clusters of near-duplicate colors, one table per cluster.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The section.
     */
    private renderColorClusters(inventory: Inventory): string {

        const { threshold, clusters } = inventory.colorClusters
        const title = `## Color clusters (${clusters.length})`
        const intro = `Colors with the same alpha and a CIEDE2000 distance (ΔE) to the representative below ${threshold}. The representative is the most used member. Suggestions only.`

        if (clusters.length === 0) return `${title}\n\n${intro}\n\nNone found.`

        return [title, intro, ...clusters.map(cluster => this.renderColorCluster(cluster))].join('\n\n')
    }

    /**
     * Renders one color cluster.
     *
     * @param {ColorCluster} cluster - The cluster.
     *
     * @returns {string} The sub-section.
     */
    private renderColorCluster(cluster: ColorCluster): string {

        const rows = cluster.members.map(member => `| ${code(member.value)} | ${member.count} | ${member.deltaE} | ${member.value === cluster.representative ? 'representative' : ''} |`)

        return [`### ${code(cluster.representative)} — ${cluster.count} uses`, '', '| Color | Count | ΔE | |', '| --- | ---: | ---: | --- |', ...rows].join('\n')
    }

    /**
     * Renders the scale of one kind, sorted by magnitude.
     *
     * @param {ScaleKind} kind - The kind.
     * @param {ScaleStep[]} steps - The steps of the scale.
     *
     * @returns {string} The section.
     */
    private renderScale(kind: ScaleKind, steps: ScaleStep[]): string {

        const title = `## ${KIND_TITLES[kind]} scale (${steps.length})`

        if (steps.length === 0) return `${title}\n\nNone found.`

        return [title, '', '| Value | Count |', '| --- | ---: |', ...steps.map(step => `| ${code(step.value)} | ${step.count} |`)].join('\n')
    }

    /**
     * Renders the table of one value kind.
     *
     * @param {ValueKind} kind - The kind.
     * @param {ValueEntry[]} entries - The values of that kind.
     *
     * @returns {string} The section.
     */
    private renderKind(kind: ValueKind, entries: ValueEntry[]): string {

        const title = `## ${KIND_TITLES[kind]} (${entries.length})`

        if (entries.length === 0) return `${title}\n\nNone found.`

        const rows = entries.map(entry => `| ${code(entry.value)} | ${entry.count} | ${entry.sources.join(', ')} |`)

        return [title, '', '| Value | Count | Sources |', '| --- | ---: | --- |', ...rows].join('\n')
    }

    /**
     * Renders whether the Tailwind classes were resolved to values.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The section.
     */
    private renderTailwind(inventory: Inventory): string {

        const { status, version, message } = inventory.tailwind

        return `## Tailwind\n\n${status === 'resolved' ? `Resolved with Tailwind ${version}.` : `Not resolved: ${message ?? status}`}`
    }

    /**
     * Renders the values that come from the Tailwind classes of dependencies, per package. They are not counted in the values of the app.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The section.
     */
    private renderDependencies(inventory: Inventory): string {

        const title = '## From dependencies'

        if (inventory.dependencies.length === 0) return `${title}\n\nNone.`

        const packages = inventory.dependencies.map(dependency => [`### ${dependency.package}`, ...VALUE_KINDS.filter(kind => dependency.values[kind].length > 0).map(kind => this.renderKind(kind, dependency.values[kind]).replace(/^## /, '#### '))].join('\n\n'))

        return [title, ...packages].join('\n\n')
    }

    /**
     * Renders the CSS custom property declarations.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The section.
     */
    private renderCssVariables(inventory: Inventory): string {

        const title = `## CSS variables (${inventory.cssVariables.length})`

        if (inventory.cssVariables.length === 0) return `${title}\n\nNone found.`

        const rows = inventory.cssVariables.map(variable => `| ${code(variable.name)} | ${code(variable.value)} | ${code(variable.selector)} | ${code(`${variable.file}:${variable.line}`)} |`)

        return [title, '', '| Name | Value | Selector | Location |', '| --- | --- | --- | --- |', ...rows].join('\n')
    }

    /**
     * Renders the raw class names, which are not resolved to values yet.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The section.
     */
    private renderClassNames(inventory: Inventory): string {

        const title = `## Class names (${inventory.classNames.length})`

        if (inventory.classNames.length === 0) return `${title}\n\nNone found.`

        const rows = inventory.classNames.map(entry => `| ${code(entry.name)} | ${entry.count} |`)

        return [title, '', '| Class name | Count |', '| --- | ---: |', ...rows].join('\n')
    }

    /**
     * Renders what could not be read.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The section.
     */
    private renderUnresolved(inventory: Inventory): string {

        const title = `## Unresolved (${inventory.unresolved.length})`

        if (inventory.unresolved.length === 0) return `${title}\n\nNone.`

        const items = inventory.unresolved.map(item => `- ${code(`${item.file}:${item.line}`)} — ${item.reason}${item.snippet ? `: ${code(item.snippet)}` : ''}`)

        return [title, '', ...items].join('\n')
    }
}

/**
 * Formats text as inline code, safe to put in a table cell.
 *
 * @param {string} text - The text.
 *
 * @returns {string} The text in backticks, on one line, with pipes escaped.
 */
function code(text: string): string {

    return `\`${text.replace(/\s*\n\s*/g, ' ').replace(/\|/g, '\\|')}\``
}
