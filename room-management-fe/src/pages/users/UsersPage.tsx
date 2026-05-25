import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
  Table, Button, Tag, Space, Typography, App, Modal, Form, Input, Select, Switch, Grid,
} from 'antd'
import { PlusOutlined, EditOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import { userService } from '@/services/userService'
import { User, UserRole, UserFormData } from '@/types'
import { formatDateTime } from '@/utils/helpers'

const { Title } = Typography
const { useBreakpoint } = Grid

const roleColors: Record<UserRole, string> = {
  [UserRole.ADMIN]:        'red',
  [UserRole.MANAGER]:      'orange',
  [UserRole.FRONT_DESK]:   'blue',
  [UserRole.HOUSEKEEPING]: 'green',
}

export default function UsersPage() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { message } = App.useApp()
  const screens = useBreakpoint()
  const isMobile = !screens.sm

  const [modalOpen, setModalOpen] = useState(false)
  const [editUser, setEditUser] = useState<User | undefined>()
  const [form] = Form.useForm()

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: () => userService.getAll(),
  })

  const createMutation = useMutation({
    mutationFn: userService.create,
    onSuccess: () => {
      message.success('สร้างผู้ใช้สำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setModalOpen(false)
      form.resetFields()
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<UserFormData> }) =>
      userService.update(id, data),
    onSuccess: () => {
      message.success('อัพเดตสำเร็จ')
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setModalOpen(false)
      setEditUser(undefined)
      form.resetFields()
    },
    onError: () => message.error('เกิดข้อผิดพลาด'),
  })

  const toggleMutation = useMutation({
    mutationFn: userService.toggleActive,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] }),
  })

  const handleOpen = (user?: User) => {
    setEditUser(user)
    if (user) {
      form.setFieldsValue({ ...user, password: '' })
    } else {
      form.resetFields()
    }
    setModalOpen(true)
  }

  const handleSubmit = (values: UserFormData) => {
    if (editUser) {
      const data: Partial<UserFormData> = { ...values }
      if (!values.password) delete data.password
      updateMutation.mutate({ id: editUser.id, data })
    } else {
      createMutation.mutate(values)
    }
  }

  const columns = [
    {
      title: t('users.name'),
      dataIndex: 'name',
      render: (v: string) => <span className="font-medium">{v}</span>,
    },
    {
      title: t('users.username'),
      dataIndex: 'username',
      responsive: ['sm' as const],
      render: (v: string) => <span className="font-mono text-sm text-gray-600">{v}</span>,
    },
    {
      title: t('users.email'),
      dataIndex: 'email',
      responsive: ['lg' as const],
      render: (v: string) => v || '-',
    },
    {
      title: t('users.role'),
      dataIndex: 'role',
      render: (v: UserRole) => (
        <Tag color={roleColors[v]}>{t(`users.roles.${v}`)}</Tag>
      ),
    },
    {
      title: t('common.active'),
      dataIndex: 'isActive',
      responsive: ['md' as const],
      render: (v: boolean, record: User) => (
        <Switch
          checked={v}
          onChange={() => toggleMutation.mutate(record.id)}
          size="small"
        />
      ),
    },
    {
      title: t('common.createdAt'),
      dataIndex: 'createdAt',
      responsive: ['xl' as const],
      render: (v: string) => formatDateTime(v),
    },
    {
      title: t('common.actions'),
      render: (_: any, record: User) => (
        <Button
          size="small"
          icon={<EditOutlined />}
          onClick={() => handleOpen(record)}
        />
      ),
    },
  ]

  return (
    <div className="pb-6">
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>{t('users.title')}</Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpen()}>
          {t('users.addUser')}
        </Button>
      </div>

      <div className="section-card">
        <Table
          rowKey="id"
          columns={columns}
          dataSource={users}
          loading={isLoading}
          size={isMobile ? 'small' : 'middle'}
          pagination={{ pageSize: 20, simple: isMobile }}
          scroll={{ x: 300 }}
        />
      </div>

      <Modal
        title={editUser ? t('users.editUser') : t('users.addUser')}
        open={modalOpen}
        onCancel={() => { setModalOpen(false); setEditUser(undefined); form.resetFields() }}
        onOk={() => form.submit()}
        confirmLoading={createMutation.isPending || updateMutation.isPending}
        width={isMobile ? 'calc(100vw - 32px)' : 500}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <Form.Item
              name="name"
              label={t('users.name')}
              rules={[{ required: true, message: t('validation.required') }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="username"
              label={t('users.username')}
              rules={[{ required: true, message: t('validation.required') }]}
            >
              <Input disabled={!!editUser} />
            </Form.Item>
          </div>

          <Form.Item name="email" label={t('users.email')}>
            <Input type="email" />
          </Form.Item>

          <Form.Item
            name="role"
            label={t('users.role')}
            rules={[{ required: true, message: t('validation.required') }]}
          >
            <Select
              options={Object.values(UserRole).map((r) => ({
                value: r,
                label: t(`users.roles.${r}`),
              }))}
            />
          </Form.Item>

          <Form.Item
            name="password"
            label={editUser ? `${t('users.password')} (ใหม่ - เว้นว่างถ้าไม่เปลี่ยน)` : t('users.password')}
            rules={editUser ? [] : [{ required: true, message: t('validation.required') }]}
          >
            <Input.Password />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}
