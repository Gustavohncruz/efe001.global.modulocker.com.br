import { deviceConsoleStore } from '../device-console.store'

const estado = () => deviceConsoleStore.getState()

describe('deviceConsoleStore', () => {
  beforeEach(() => {
    deviceConsoleStore.setState({
      serialNumber: '',
      selectedTags: [],
      openTag: null,
      cameraResetOpen: false
    })
  })

  it('seleciona e desmarca boxes, sempre em ordem e sem repetir', () => {
    estado().toggleTag(7)
    estado().toggleTag(3)
    expect(estado().selectedTags).toEqual([3, 7])

    estado().toggleTag(7)
    expect(estado().selectedTags).toEqual([3])

    estado().setTags([9, 1, 9])
    expect(estado().selectedTags).toEqual([1, 9])

    estado().clearTags()
    expect(estado().selectedTags).toEqual([])
  })

  it('abre e fecha o box e a confirmação do reset da câmera', () => {
    estado().openBox(14)
    estado().setCameraResetOpen(true)
    expect(estado()).toMatchObject({ openTag: 14, cameraResetOpen: true })

    estado().closeBox()
    expect(estado().openTag).toBeNull()
  })

  it('trocar de Modulocker limpa seleção, box aberto e confirmação', () => {
    estado().bind('03DAA8C1040400')
    estado().setTags([1, 2])
    estado().openBox(2)
    estado().setCameraResetOpen(true)

    estado().bind('03DAA8C1040400')
    expect(estado().selectedTags).toEqual([1, 2])

    estado().bind('0CB16A41D00000')
    expect(estado()).toMatchObject({
      serialNumber: '0CB16A41D00000',
      selectedTags: [],
      openTag: null,
      cameraResetOpen: false
    })
  })
})
