import { Icon, Row, SelectButton } from 'toto-design'

/** Not selected, selected and disabled, with and without an icon. All have the same size. */
export default function SelectButtonStates() {

    return (
        <Row gap="2" wrap>
            <SelectButton label="ape-ui" />
            <SelectButton label="ape-ui" selected />
            <SelectButton label="ape-ui" icon={<Icon src="/icons/repo.svg" />} />
            <SelectButton label="ape-ui" icon={<Icon src="/icons/repo.svg" />} selected />
            <SelectButton label="ape-ui" icon={<Icon src="/icons/repo.svg" />} disabled />
        </Row>
    )
}
