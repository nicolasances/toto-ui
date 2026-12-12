import { Inventory, VALUE_KINDS, ValueKind } from '../model/inventory.js'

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
     * Renders the report: a table per value kind, then CSS variables, raw class names and the unresolved list.
     *
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The markdown report.
     */
    render(inventory: Inventory): string {

        const sections = [
            '# Design audit report',
            'Generated from `inventory.json`. Counts are the number of places a value is used. Values are normalized: the same value written with different case or spacing is counted once.',
            ...VALUE_KINDS.map(kind => this.renderKind(kind, inventory)),
            this.renderCssVariables(inventory),
            this.renderClassNames(inventory),
            this.renderUnresolved(inventory),
        ]

        return sections.join('\n\n') + '\n'
    }

    /**
     * Renders the table of one value kind.
     *
     * @param {ValueKind} kind - The kind.
     * @param {Inventory} inventory - The inventory.
     *
     * @returns {string} The section.
     */
    private renderKind(kind: ValueKind, inventory: Inventory): string {

        const entries = inventory.values[kind]
        const title = `## ${KIND_TITLES[kind]} (${entries.length})`

        if (entries.length === 0) return `${title}\n\nNone found.`

        const rows = entries.map(entry => `| ${code(entry.value)} | ${entry.count} | ${entry.sources.join(', ')} |`)

        return [title, '', '| Value | Count | Sources |', '| --- | ---: | --- |', ...rows].join('\n')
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

        const title = `## Class names, not resolved yet (${inventory.classNames.length})`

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
