import { useState } from 'react'
import { Image, SimpleGrid } from '@mantine/core'
import { Lightbox, type LightboxSlideData } from '@mantine/lightbox'

export const ImagesViewer = ({ images }: { images: string[] }) => {
  const [opened, setOpened] = useState(false)
  const [index, setIndex] = useState(0)

  const slides: LightboxSlideData[] = images.map(src => ({ src }))

  return (
    <>
      <Lightbox
        opened={opened}
        onClose={() => setOpened(false)}
        slides={slides}
        currentIndex={index}
        onIndexChange={setIndex}
        withThumbnails
        closeOnClickOutside
        loop
      />

      <SimpleGrid cols={3} spacing="sm">
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            radius="md"
            style={{ cursor: 'pointer' }}
            onClick={() => {
              setIndex(i)
              setOpened(true)
            }}
          />
        ))}
      </SimpleGrid>
    </>
  )
}
