import { Inventory, VALUE_KINDS, ValueEntry, ValueKind } from '../model/inventory.js'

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
     * Renders the report: the Tailwind status, a table per value kind, then CSS variables, class names, the values from dependencies and the unresolved list.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The markdown report.
     */
    render(inventory: Inventory): string {

        const sections = [
            '# Design audit report',
            'Generated from `inventory.json`. Counts are the number of places a value is used. Values are normalized: the same value written with different case or spacing is counted once.',
            this.renderTailwind(inventory),
            ...VALUE_KINDS.map(kind => this.renderKind(kind, inventory.values[kind])),
            this.renderCssVariables(inventory),
            this.renderClassNames(inventory),
            this.renderDependencies(inventory),
            this.renderUnresolved(inventory),
        ]

        return sections.join('\n\n') + '\n'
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
