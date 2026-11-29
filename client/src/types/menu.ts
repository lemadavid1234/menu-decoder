

type Special = {
    sentence: string,
    price: string | null
}


export type ExtractedMenu = {
    specials: Special[]
    day: string | null, //since res.json() gives a string, and typescript type is just a label
    concerns: string | null,
    is_special: boolean
}


export type ConfirmedMenu = {
    specials: Special[]
    day: string | null
}

export type SavedMenu = {
    id: number
    specials: Special[]
    day: string | null
    status: "pending" | "processing" | "completed" | "failed"
    error_message: string | null
}

export type ExplainedSpecial = {
    sentence: string
    price: string | null
    position: number

    possible_ingredients: string[]
    dietary_restrictions: string[]
    allergens: string[]
    suggested_wine_pairing: string[]
    description: string
    origin: string | null
    pronunciation: string
}

export type ExplainedMenu = {
    day: string | null
    specials: ExplainedSpecial[]
    status: "completed"
}

type Processing = {
    status: "processing"
}

type Failed = {
    status: "failed"
    error_message: string
}

export type ExplanationResponse = ExplainedMenu | Processing | Failed