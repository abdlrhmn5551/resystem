import { useState } from 'react';
import { Button } from '../components/button';
import { Input } from '../components/input';
import { Badge } from '../components/badge';
import { Card, CardHeader, CardContent, CardTitle } from '../components/card';
import { Modal, ModalFooter } from '../components/modal';
import { Tabs } from '../components/tabs';
import { Toast } from '../components/toast';
import { LoadingSpinner } from '../components/loading';
import { Heart, Star, Zap } from 'lucide-react';

export function DesignSystem() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--background)] p-8 dark">
      <div className="max-w-7xl mx-auto space-y-12">
        <div>
          <h1 className="text-4xl font-bold mb-2">Design System</h1>
          <p className="text-[var(--muted-foreground)]">
            Complete UI component library for Restaurant POS
          </p>
        </div>

        {/* Colors */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Color Palette</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="w-full h-20 bg-[var(--primary)] rounded-lg mb-2" />
              <p className="font-semibold">Primary</p>
              <p className="text-sm text-[var(--muted-foreground)]">Indigo</p>
            </Card>
            <Card className="p-4">
              <div className="w-full h-20 bg-[var(--accent)] rounded-lg mb-2" />
              <p className="font-semibold">Accent</p>
              <p className="text-sm text-[var(--muted-foreground)]">Cyan</p>
            </Card>
            <Card className="p-4">
              <div className="w-full h-20 bg-[var(--success)] rounded-lg mb-2" />
              <p className="font-semibold">Success</p>
              <p className="text-sm text-[var(--muted-foreground)]">Green</p>
            </Card>
            <Card className="p-4">
              <div className="w-full h-20 bg-[var(--warning)] rounded-lg mb-2" />
              <p className="font-semibold">Warning</p>
              <p className="text-sm text-[var(--muted-foreground)]">Amber</p>
            </Card>
          </div>
        </section>

        {/* Typography */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Typography</h2>
          <Card className="p-6 space-y-4">
            <div>
              <h1>Heading 1 - Large heading text</h1>
            </div>
            <div>
              <h2>Heading 2 - Medium heading text</h2>
            </div>
            <div>
              <h3>Heading 3 - Small heading text</h3>
            </div>
            <div>
              <p>Body text - This is regular paragraph text for content.</p>
            </div>
            <div>
              <p className="text-sm text-[var(--muted-foreground)]">
                Small text - Helper text and captions
              </p>
            </div>
          </Card>
        </section>

        {/* Buttons */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Buttons</h2>
          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex flex-wrap gap-4">
                <Button variant="primary">Primary</Button>
                <Button variant="secondary">Secondary</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="danger">Danger</Button>
                <Button variant="success">Success</Button>
              </div>
              <div className="flex flex-wrap gap-4">
                <Button variant="primary" size="sm">Small</Button>
                <Button variant="primary" size="md">Medium</Button>
                <Button variant="primary" size="lg">Large</Button>
              </div>
              <div className="flex flex-wrap gap-4">
                <Button variant="primary" disabled>Disabled</Button>
                <Button variant="primary" loading>Loading</Button>
              </div>
            </div>
          </Card>
        </section>

        {/* Inputs */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Inputs</h2>
          <Card className="p-6">
            <div className="space-y-4 max-w-md">
              <Input label="Default Input" placeholder="Enter text..." />
              <Input label="With Helper Text" placeholder="Enter text..." helperText="This is helper text" />
              <Input label="With Error" placeholder="Enter text..." error="This field is required" />
              <Input label="Disabled Input" placeholder="Enter text..." disabled />
            </div>
          </Card>
        </section>

        {/* Badges */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Badges</h2>
          <Card className="p-6">
            <div className="flex flex-wrap gap-3">
              <Badge variant="default">Default</Badge>
              <Badge variant="primary">Primary</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="danger">Danger</Badge>
              <Badge variant="primary">Accent</Badge>
            </div>
          </Card>
        </section>

        {/* Cards */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Cards</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Card</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-[var(--muted-foreground)]">
                  This is a basic card with header and content.
                </p>
              </CardContent>
            </Card>
            <Card hover>
              <CardHeader>
                <CardTitle>Hover Card</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-[var(--muted-foreground)]">
                  This card has hover effects.
                </p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] text-white">
              <CardHeader>
                <CardTitle>Gradient Card</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-white/90">
                  This card has a gradient background.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Modal */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Modal</h2>
          <Card className="p-6">
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              Open Modal
            </Button>
            <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Example Modal">
              <p className="text-[var(--muted-foreground)] mb-4">
                This is a modal dialog. You can put any content here.
              </p>
              <ModalFooter>
                <Button variant="ghost" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" onClick={() => setModalOpen(false)}>
                  Confirm
                </Button>
              </ModalFooter>
            </Modal>
          </Card>
        </section>

        {/* Tabs */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Tabs</h2>
          <Card className="p-6">
            <Tabs
              tabs={[
                { label: 'Overview', value: 'overview', content: <p>Overview content goes here</p> },
                { label: 'Details', value: 'details', content: <p>Details content goes here</p> },
                { label: 'Settings', value: 'settings', content: <p>Settings content goes here</p> },
              ]}
            />
          </Card>
        </section>

        {/* Toast */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Toast Notifications</h2>
          <div className="space-y-4">
            <Toast type="success" title="Success!" message="Your changes have been saved." />
            <Toast type="error" title="Error" message="Something went wrong. Please try again." />
            <Toast type="warning" title="Warning" message="This action cannot be undone." />
            <Toast type="info" title="Info" message="New update available." />
          </div>
        </section>

        {/* Loading */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Loading States</h2>
          <Card>
            <CardContent className="p-12">
              <LoadingSpinner />
            </CardContent>
          </Card>
        </section>

        {/* Icons */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Icons</h2>
          <Card className="p-6">
            <div className="flex gap-6 text-[var(--primary)]">
              <Heart className="w-8 h-8" />
              <Star className="w-8 h-8" />
              <Zap className="w-8 h-8" />
            </div>
          </Card>
        </section>

        {/* Spacing System */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Spacing System</h2>
          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 text-sm text-[var(--muted-foreground)]">4px</div>
                <div className="h-4 w-4 bg-[var(--primary)]" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 text-sm text-[var(--muted-foreground)]">8px</div>
                <div className="h-4 w-8 bg-[var(--primary)]" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 text-sm text-[var(--muted-foreground)]">12px</div>
                <div className="h-4 w-12 bg-[var(--primary)]" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 text-sm text-[var(--muted-foreground)]">16px</div>
                <div className="h-4 w-16 bg-[var(--primary)]" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 text-sm text-[var(--muted-foreground)]">24px</div>
                <div className="h-4 w-24 bg-[var(--primary)]" />
              </div>
              <div className="flex items-center gap-4">
                <div className="w-16 text-sm text-[var(--muted-foreground)]">32px</div>
                <div className="h-4 w-32 bg-[var(--primary)]" />
              </div>
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
