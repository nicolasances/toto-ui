/** A rule telling when the component is the wrong choice. */
export interface AlternativeRule {
    when: string            // The situation in which the component should not be used.
    useInstead: string      // What to use in that situation.
}

/** A prop of a component, as documented. */
export interface PropDoc {
    name: string            // The prop name.
    type: string            // The type, as shown to readers, e.g. "'start' | 'center'".
    required: boolean       // Whether the prop must be passed.
    default?: string        // The default value, when the prop is optional and has one.
    description: string     // What the prop does.
}

/** A named variant of a component. */
export interface VariantDoc {
    name: string            // The variant name.
    description: string     // What it looks like or is for.
}

/** A reference to a real example file. */
export interface ExampleRef {
    title: string           // The title shown above the example.
    file: string            // The file name in examples/, e.g. 'StackBasic.tsx'.
}

/** How one usage of an older component (toto-react, tome) is written with this component. */
export interface MigrationRule {
    from: string            // The old usage, in markdown, e.g. '`RoundButton type="filled"`'.
    to: string              // The new usage, in markdown, e.g. '`Button variant="filled"`'.
}

/** The documentation of one component, as stored in manifests/<Component>.json. */
export interface ComponentManifest {
    name: string                        // The exported name of the component.
    family: string                      // The family the component is grouped under on the site, e.g. 'Layout'.
    purpose: string                     // One line saying what the component is.
    whenToUse: string[]                 // Situations in which to use it.
    whenNotToUse: AlternativeRule[]     // Situations in which not to use it, each with the alternative.
    props: PropDoc[]                    // The props.
    variants: VariantDoc[]              // The variants.
    dos: string[]                       // Things to do.
    donts: string[]                     // Things not to do.
    examples: ExampleRef[]              // The examples, which are real .tsx files.
    migration?: MigrationRule[]         // How older components map to this one. Only for components that replace existing ones.
}
