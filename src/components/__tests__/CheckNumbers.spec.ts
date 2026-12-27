import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { flushPromises, mount } from '@vue/test-utils'
import { lotteryService } from '@/services/lotteryService'
import CheckNumbers from '../CheckNumbers.vue'

const checkGame = async (numbers: string) => {
  const wrapper = mount(CheckNumbers, { props: { gameSlug: 'megasena', color: 'green' } })
  await wrapper.find('#user-numbers').setValue(numbers)
  await wrapper.find('button').trigger('click')
  await flushPromises()
  return wrapper
}

describe('CheckNumbers', () => {
  beforeEach(() => {
    vi.stubEnv('TZ', 'America/Sao_Paulo')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
  })

  it('mostra a data do sorteio sem voltar um dia no fuso do Brasil', async () => {
    const checkNumbers = vi.spyOn(lotteryService, 'checkNumbers').mockResolvedValue({
      winner: true,
      message: 'Esses números já foram sorteados!',
      contests: [{ draw_number: 3099, draw_date: '2026-12-15T00:00:00.000000Z', prizes: [] }],
    })

    const wrapper = await checkGame('01, 02 03-04, 05, 06')

    expect(checkNumbers).toHaveBeenCalledWith('megasena', [1, 2, 3, 4, 5, 6])
    expect(wrapper.text()).toContain('(15/12/2026)')
  })

  it('pede os números quando o campo está vazio', async () => {
    const checkNumbers = vi.spyOn(lotteryService, 'checkNumbers')

    const wrapper = await checkGame('')

    expect(checkNumbers).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain('Por favor, insira os números do seu jogo.')
  })
})
