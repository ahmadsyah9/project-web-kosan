import { Button, Card, Input, Badge } from '../components/UI';
import { useState } from 'react';

export default function ComponentShowcase() {
  const [inputValue, setInputValue] = useState('');
  const [inputError, setInputError] = useState('');

  return (
    <div style={{ backgroundColor: '#FFF1F5', minHeight: '100vh', padding: '32px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ color: '#29232A', fontSize: '32px', fontWeight: 'bold', marginBottom: '32px' }}>
          UI Component Showcase
        </h1>

        {/* Button Section */}
        <Card variant="outlined" padding="lg" className="mb-8">
          <h2 style={{ color: '#29232A', fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
            Buttons
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '24px' }}>
            <div>
              <p style={{ color: '#77717A', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Primary</p>
              <Button variant="primary" fullWidth>Primary Button</Button>
            </div>
            <div>
              <p style={{ color: '#77717A', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Secondary</p>
              <Button variant="secondary" fullWidth>Secondary Button</Button>
            </div>
            <div>
              <p style={{ color: '#77717A', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Outline</p>
              <Button variant="outline" fullWidth>Outline Button</Button>
            </div>
            <div>
              <p style={{ color: '#77717A', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Ghost</p>
              <Button variant="ghost" fullWidth>Ghost Button</Button>
            </div>
          </div>

          <div>
            <p style={{ color: '#77717A', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Sizes</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
          </div>

          <div style={{ marginTop: '16px' }}>
            <p style={{ color: '#77717A', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>States</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Button>Normal</Button>
              <Button disabled>Disabled</Button>
              <Button loading>Loading</Button>
            </div>
          </div>
        </Card>

        {/* Card Section */}
        <Card variant="outlined" padding="lg" className="mb-8">
          <h2 style={{ color: '#29232A', fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
            Cards
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
            <Card variant="default">
              <h3 style={{ color: '#29232A', fontWeight: 600, marginBottom: '8px' }}>Default Card</h3>
              <p style={{ color: '#77717A' }}>This is a default card with minimal shadow.</p>
            </Card>

            <Card variant="elevated">
              <h3 style={{ color: '#29232A', fontWeight: 600, marginBottom: '8px' }}>Elevated Card</h3>
              <p style={{ color: '#77717A' }}>This is an elevated card with more pronounced shadow.</p>
            </Card>

            <Card variant="outlined">
              <h3 style={{ color: '#29232A', fontWeight: 600, marginBottom: '8px' }}>Outlined Card</h3>
              <p style={{ color: '#77717A' }}>This is an outlined card with pink border.</p>
            </Card>
          </div>
        </Card>

        {/* Input Section */}
        <Card variant="outlined" padding="lg" className="mb-8">
          <h2 style={{ color: '#29232A', fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
            Inputs
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
            <Input
              label="Text Input"
              placeholder="Enter text..."
              helperText="This is a helper text"
            />

            <Input
              label="With Error"
              placeholder="Try this..."
              error="This field is required"
              defaultValue="Invalid"
            />

            <Input
              label="Email"
              type="email"
              placeholder="your@email.com"
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
            />
          </div>

          <div style={{ marginTop: '24px' }}>
            <p style={{ color: '#77717A', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Sizes</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
              <Input size="sm" placeholder="Small input" />
              <Input size="md" placeholder="Medium input" />
              <Input size="lg" placeholder="Large input" />
            </div>
          </div>
        </Card>

        {/* Badge Section */}
        <Card variant="outlined" padding="lg" className="mb-8">
          <h2 style={{ color: '#29232A', fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
            Badges
          </h2>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
            <Badge>Default</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="danger">Danger</Badge>
            <Badge variant="info">Info</Badge>
          </div>

          <div>
            <p style={{ color: '#77717A', marginBottom: '8px', fontSize: '14px', fontWeight: 600 }}>Sizes</p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <Badge size="sm">Small</Badge>
              <Badge size="md">Medium</Badge>
              <Badge size="lg">Large</Badge>
            </div>
          </div>
        </Card>

        <Card variant="outlined" padding="lg">
          <h2 style={{ color: '#29232A', fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
            Status Badges (Use Cases)
          </h2>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <Badge variant="success">LUNAS</Badge>
            <Badge variant="warning">MENUNGGU_VERIFIKASI</Badge>
            <Badge variant="danger">GAGAL</Badge>
            <Badge variant="info">PENDING</Badge>
          </div>
        </Card>
      </div>
    </div>
  );
}
