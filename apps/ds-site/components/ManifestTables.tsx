import type { ComponentManifest } from '../../../packages/toto-design/scripts/manifests/model'

/** The props table of a component page. */
export function PropsTable({ props }: { props: ComponentManifest['props'] }) {

    return (
        <table className="w-full text-left text-lg text-default">
            <thead><tr><th className="p-2">Prop</th><th className="p-2">Type</th><th className="p-2">Required</th><th className="p-2">Default</th><th className="p-2">Description</th></tr></thead>
            <tbody>
                {props.map(prop => (
                    <tr key={prop.name} className="border-t border-subtle align-top">
                        <td className="p-2 font-semibold">{prop.name}</td>
                        <td className="p-2"><code>{prop.type}</code></td>
                        <td className="p-2">{prop.required ? 'yes' : 'no'}</td>
                        <td className="p-2">{prop.default ? <code>{prop.default}</code> : '-'}</td>
                        <td className="p-2">{prop.description}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    )
}

/** A titled list of strings. */
export function BulletList({ title, items }: { title: string, items: string[] }) {

    return (
        <div>
            <h3 className="mb-1 text-xl font-semibold text-default">{title}</h3>
            <ul className="list-disc pl-5 text-lg text-default">{items.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
    )
}
