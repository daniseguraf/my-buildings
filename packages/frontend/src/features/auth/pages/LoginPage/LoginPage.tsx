import {
  Paper,
  Title,
  Text,
  TextInput,
  PasswordInput,
  Button,
  Group,
  Stack,
  Box,
  Badge,
  Divider,
  Grid,
  Flex,
  Anchor,
} from '@mantine/core'
import {
  BuildingApartmentIcon,
  LockIcon,
  EnvelopeIcon,
  GithubLogoIcon,
  ArrowUpRightIcon,
} from '@phosphor-icons/react'
import { useForm } from '@mantine/form'
import { zod4Resolver } from 'mantine-form-zod-resolver'
import { loginFormSchema } from './LoginPage.helpers'
import type { LoginUserDto } from '@features/auth/types/auth.types'
import { useLogin } from '@features/auth/hooks/mutations/useLogin'
import { TECH_STACK, FEATURES, DEMO_ACCOUNTS } from './loginData'

export const LoginPage = () => {
  const { mutate: loginMutation, isPending: isLoginPending } = useLogin()

  const form = useForm<LoginUserDto>({
    validateInputOnBlur: true,
    validate: zod4Resolver(loginFormSchema),
    initialValues: {
      email: '',
      password: '',
    },
  })

  const handleLogin = () => {
    if (form.validate().hasErrors) return

    loginMutation(form.values)
  }

  const handleSelectDemo = (demoEmail: string, demoPassword: string) => {
    form.setValues({
      email: demoEmail,
      password: demoPassword,
    })
  }

  return (
    <Grid
      gap={0}
      h="100vh"
      styles={{ inner: { height: '100%', alignItems: 'stretch' } }}
    >
      <Grid.Col
        span={{ base: 12, lg: 6.5 }}
        bg="linear-gradient(135deg, #5465d8 0%, #6859d2 50%, #734ec9 100%)"
        c="white"
      >
        <Flex direction="column" mih="100vh" p={{ base: 'xl', md: 48 }}>
          {/* Header */}
          <Group justify="space-between" align="flex-start" gap="md">
            <Stack gap="xs" align="start">
              <Group gap="xs">
                <BuildingApartmentIcon size={28} />
                <Text fw={700} size="xl" style={{ letterSpacing: '-0.5px' }}>
                  My Buildings
                </Text>
              </Group>

              <Group gap={6} visibleFrom="sm">
                {TECH_STACK.map(tech => (
                  <Badge
                    key={tech}
                    size="sm"
                    radius="xl"
                    styles={{
                      root: {
                        backgroundColor: 'rgba(255, 255, 255, 0.14)',
                        color: 'white',
                        textTransform: 'none',
                        fontWeight: 500,
                      },
                    }}
                  >
                    {tech}
                  </Badge>
                ))}
              </Group>
            </Stack>

            <Anchor
              href="https://github.com/daniseguraf/my-buildings"
              target="_blank"
              rel="noopener noreferrer"
              underline="never"
            >
              <Badge
                size="lg"
                variant="outline"
                color="white"
                radius="md"
                leftSection={<GithubLogoIcon weight="bold" size={14} />}
                rightSection={<ArrowUpRightIcon size={14} />}
                styles={{
                  root: {
                    backgroundColor: 'rgba(255, 255, 255, 0.14)',
                    color: 'white',
                    textTransform: 'none',
                    fontWeight: 500,
                    cursor: 'pointer',
                  },
                }}
              >
                View on GitHub
              </Badge>
            </Anchor>
          </Group>

          {/* Body content */}
          <Stack justify="center" flex={1} py="md">
            <Stack gap="md">
              <Badge
                w="fit-content"
                size="sm"
                radius="xl"
                styles={{
                  root: {
                    backgroundColor: 'rgba(255, 255, 255, 0.16)',
                    color: 'white',
                    letterSpacing: '0.5px',
                  },
                }}
              >
                FULL-STACK PORTFOLIO PROJECT • BY DANIEL SEGURA
              </Badge>

              <Stack gap={8}>
                <Title order={1} fz={{ base: 28, sm: 38 }} fw={800} lh={1.15}>
                  Modern Residential & Building Management System
                </Title>

                <Text fz="md" c="rgba(255, 255, 255, 0.85)" lh={1.6}>
                  A production-ready platform designed to simplify property
                  administration with role-based access and common areas
                  reservation system.
                </Text>
              </Stack>
            </Stack>

            {/* Features */}
            <Stack gap="md" mt="md">
              {FEATURES.map(feature => {
                return (
                  <Paper
                    key={feature.title}
                    p="md"
                    radius="md"
                    style={{
                      backgroundColor: 'rgba(255, 255, 255, 0.11)',
                      border: '1px solid rgba(255, 255, 255, 0.18)',
                      backdropFilter: 'blur(6px)',
                    }}
                  >
                    <Stack gap={8}>
                      <Group gap="xs">
                        <Text fz="md" fw={600}>
                          {feature.icon}
                        </Text>
                        <Text fw={600} fz="md" c="white">
                          {feature.title}
                        </Text>
                      </Group>

                      <Text fz="sm" c="rgba(255, 255, 255, 0.85)" lh={1.5}>
                        {feature.description}
                      </Text>

                      <Group gap={6} mt={2}>
                        {feature.tags.map(tag => (
                          <Badge
                            key={tag}
                            radius="xl"
                            styles={{
                              root: {
                                backgroundColor: 'rgba(255, 255, 255, 0.15)',
                                color: 'white',
                                textTransform: 'none',
                                fontWeight: 500,
                              },
                            }}
                          >
                            {tag}
                          </Badge>
                        ))}
                      </Group>
                    </Stack>
                  </Paper>
                )
              })}
            </Stack>
          </Stack>
        </Flex>
      </Grid.Col>

      <Grid.Col span={{ base: 12, lg: 5.5 }} h="100%">
        <Box
          h="100%"
          bg="gray.0"
          p={{ base: 'md', sm: 'xl' }}
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Paper
            withBorder
            shadow="md"
            p={{ base: 'lg', sm: 32 }}
            radius="md"
            w="100%"
            maw={500}
            bg="white"
          >
            <Stack gap="md">
              <Stack gap={4} ta="center">
                <Title order={2} fw={700}>
                  Sign In
                </Title>
              </Stack>

              <form onSubmit={form.onSubmit(handleLogin)}>
                <Stack gap="md">
                  <TextInput
                    label="Email"
                    placeholder="yourEmail@email.com"
                    leftSection={<EnvelopeIcon size={18} />}
                    size="md"
                    withAsterisk
                    {...form.getInputProps('email')}
                  />

                  <PasswordInput
                    label="Password"
                    placeholder="Your password"
                    leftSection={<LockIcon size={18} />}
                    size="md"
                    withAsterisk
                    {...form.getInputProps('password')}
                  />

                  <Button
                    fullWidth
                    size="md"
                    type="submit"
                    loading={isLoginPending}
                  >
                    Sign In
                  </Button>
                </Stack>
              </form>

              <Divider
                label="DEMO ACCOUNTS"
                labelPosition="center"
                my={4}
                styles={{
                  label: {
                    fontSize: '10px',
                    fontWeight: 600,
                    letterSpacing: '0.5px',
                  },
                }}
              />

              <Stack gap="xs">
                {DEMO_ACCOUNTS.map(account => {
                  return (
                    <Paper
                      key={account.role}
                      withBorder
                      p="sm"
                      radius="md"
                      bg="gray.0"
                      onClick={() =>
                        handleSelectDemo(account.email, account.password)
                      }
                      style={{
                        cursor: 'pointer',
                        transition: 'border-color 150ms ease',
                      }}
                    >
                      <Stack gap={6}>
                        <Group gap={6}>
                          <Text fz="md" fw={600}>
                            {account.icon}
                          </Text>

                          <Text fw={600} fz="md">
                            {account.role}
                          </Text>
                        </Group>

                        <Text fz="sm" c="dimmed">
                          {account.description}
                        </Text>

                        <Box
                          p={8}
                          bg="white"
                          style={{
                            borderRadius: '6px',
                            border: '1px solid var(--mantine-color-gray-2)',
                          }}
                        >
                          <Text fz="xs" ff="monospace">
                            <Text span fw={600} fz="xs">
                              Email:{' '}
                            </Text>
                            {account.email}
                          </Text>
                          <Text fz="xs" ff="monospace">
                            <Text span fw={600} fz="xs">
                              Password:{' '}
                            </Text>
                            {account.password}
                          </Text>
                        </Box>
                      </Stack>
                    </Paper>
                  )
                })}
              </Stack>

              <Text fz="xs" c="dimmed" ta="center">
                Use either account above to instantly explore the platform.
              </Text>
            </Stack>
          </Paper>

          <Text fz="xs" c="dimmed" ta="center" mt="lg">
            © 2027 My Buildings. Real estate management system.
          </Text>
        </Box>
      </Grid.Col>
    </Grid>
  )
}
