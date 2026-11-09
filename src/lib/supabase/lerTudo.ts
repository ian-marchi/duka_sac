// O Supabase (PostgREST) devolve no máximo 1000 linhas por consulta, seja qual
// for o .limit() pedido. Em 08/11/2026 app_opens passou de 1000 linhas e as
// aberturas mais novas (as de hoje) sumiam da visão geral. lerTudo pagina de
// 1000 em 1000 até acabar.
//
// `consulta` monta a query do zero a cada página e PRECISA ter ordem estável
// (ex.: .order('dia').order('user_id')), senão páginas repetem ou pulam linhas.

const PASSO = 1000

type Pagina = PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>

export async function lerTudo<T = unknown>(
  consulta: () => { range: (de: number, ate: number) => Pagina },
  maximo = 100_000,
): Promise<{ data: T[]; error: { message: string } | null }> {
  const todas: T[] = []
  for (let de = 0; de < maximo; de += PASSO) {
    const { data, error } = await consulta().range(de, de + PASSO - 1)
    if (error) return { data: todas, error }
    const linhas = (data ?? []) as T[]
    todas.push(...linhas)
    if (linhas.length < PASSO) break
  }
  return { data: todas, error: null }
}
