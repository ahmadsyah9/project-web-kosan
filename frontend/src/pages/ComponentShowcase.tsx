import { Button, Input, Badge } from '../components/UI';
import { Card, GlassPage } from '../components/GlassPage';

const title = { color: '#29232A', fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' };
const label = { color: '#77717A', marginBottom: '8px', fontSize: '14px', fontWeight: 600 };
const row = { display: 'flex', gap: '8px', flexWrap: 'wrap' } as const;
const grid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' };

export default function ComponentShowcase() {
  return (
    <GlassPage className="p-8">
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ color: '#29232A', fontSize: '32px', fontWeight: 'bold', marginBottom: '32px' }}>
          UI Component Showcase
        </h1>

        <Card padding="lg" className="mb-8">
          <h2 style={title}>Buttons</h2>
          <div style={{ ...grid, marginBottom: '24px' }}>
            {(['primary', 'secondary', 'outline', 'ghost'] as const).map((v) => (
              <div key={v}>
                <p style={label} className="capitalize">{v}</p>
                <Button variant={v} fullWidth><span className="capitalize">{v}</span> Button</Button>
              </div>
            ))}
          </div>
          <p style={label}>Sizes</p>
          <div style={row}>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>
          <p style={{ ...label, marginTop: '16px' }}>States</p>
          <div style={row}>
            <Button>Normal</Button>
            <Button disabled>Disabled</Button>
            <Button loading>Loading</Button>
          </div>
        </Card>

        <Card padding="lg" className="mb-8">
          <h2 style={title}>Cards</h2>
          <div style={grid}>
            {['Default', 'Elevated', 'Outlined'].map((name) => (
              <Card key={name}>
                <h3 style={{ color: '#29232A', fontWeight: 600, marginBottom: '8px' }}>{name} Card</h3>
                <p style={{ color: '#77717A' }}>Kartu dengan efek liquid glass.</p>
              </Card>
            ))}
          </div>
        </Card>

        <Card padding="lg" className="mb-8">
          <h2 style={title}>Inputs</h2>
          <div style={grid}>
            <Input label="Text Input" placeholder="Enter text..." helperText="This is a helper text" />
            <Input label="With Error" placeholder="Try this..." error="This field is required" defaultValue="Invalid" />
            <Input label="Email" type="email" placeholder="your@email.com" />
            <Input label="Password" type="password" placeholder="••••••••" />
          </div>
          <p style={{ ...label, marginTop: '24px' }}>Sizes</p>
          <div style={grid}>
            <Input size="sm" placeholder="Small input" />
            <Input size="md" placeholder="Medium input" />
            <Input size="lg" placeholder="Large input" />
          </div>
        </Card>

        <Card padding="lg" className="mb-8">
          <h2 style={title}>Badges</h2>
          <div style={{ ...row, marginBottom: '24px' }}>
            <Badge>Default</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="danger">Danger</Badge>
            <Badge variant="info">Info</Badge>
          </div>
          <p style={label}>Sizes</p>
          <div style={row}>
            <Badge size="sm">Small</Badge>
            <Badge size="md">Medium</Badge>
            <Badge size="lg">Large</Badge>
          </div>
        </Card>

        <Card padding="lg">
          <h2 style={title}>Status Badges (Use Cases)</h2>
          <div style={row}>
            <Badge variant="success">LUNAS</Badge>
            <Badge variant="warning">MENUNGGU_VERIFIKASI</Badge>
            <Badge variant="danger">GAGAL</Badge>
            <Badge variant="info">PENDING</Badge>
          </div>
        </Card>
      </div>
    </GlassPage>
  );
}