import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { api } from '@/lib/api-client';
import type { SeoSettings } from '@/lib/seo-defaults';

interface PreviewMeta {
  status: number;
  location?: string;
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
  image?: string;
  keywords?: string[];
  jsonLd?: Array<{ '@type'?: string | string[] }>;
}

interface Props {
  value: SeoSettings;
  onChange: <K extends keyof SeoSettings>(key: K, value: SeoSettings[K]) => void;
  onSave: () => void;
  saving: boolean;
  loaded: boolean;
}

const Counter = ({ value, ideal }: { value: string; ideal: [number, number] }) => {
  const n = value.length;
  const ok = n >= ideal[0] && n <= ideal[1];
  return (
    <span className={`text-xs ${ok ? 'text-green-600' : 'text-amber-600'}`}>
      {n} chars (ideal {ideal[0]}-{ideal[1]})
    </span>
  );
};

const SeoSettingsPanel = ({ value, onChange, onSave, saving, loaded }: Props) => {
  const [previewPath, setPreviewPath] = useState('/');
  const [preview, setPreview] = useState<PreviewMeta | null>(null);
  const [previewError, setPreviewError] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);

  const runPreview = async () => {
    setPreviewLoading(true);
    setPreviewError('');
    try {
      let path = previewPath.trim() || '/';
      // Accept a full URL pasted from the browser
      try {
        if (/^https?:\/\//i.test(path)) path = new URL(path).pathname;
      } catch {
        // keep as typed
      }
      if (!path.startsWith('/')) path = `/${path}`;
      const response = await api.get<PreviewMeta>('/seo/meta', { path });
      if (response.success && response.data) setPreview(response.data as PreviewMeta);
      else setPreviewError('Could not load metadata for this URL');
    } catch {
      setPreviewError('Could not load metadata for this URL');
    } finally {
      setPreviewLoading(false);
    }
  };

  const schemaTypes = (preview?.jsonLd || [])
    .flatMap((node) => (Array.isArray(node['@type']) ? node['@type'] : [node['@type']]))
    .filter(Boolean) as string[];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>SEO defaults</CardTitle>
          <CardDescription>
            Every article, category, city, reel, job and match page gets its own title, description, canonical URL,
            social card and structured data automatically. These values are used for the homepage and as fallbacks.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="seo-title">Homepage title</Label>
              <Counter value={value.seoDefaultTitle} ideal={[30, 65]} />
            </div>
            <Input id="seo-title" value={value.seoDefaultTitle} onChange={(e) => onChange('seoDefaultTitle', e.target.value)} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="seo-description">Homepage description</Label>
              <Counter value={value.seoDefaultDescription} ideal={[120, 160]} />
            </div>
            <Textarea
              id="seo-description"
              rows={3}
              value={value.seoDefaultDescription}
              onChange={(e) => onChange('seoDefaultDescription', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="seo-keywords">Default keywords (comma separated)</Label>
            <Input id="seo-keywords" value={value.seoDefaultKeywords} onChange={(e) => onChange('seoDefaultKeywords', e.target.value)} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="seo-og">Default social image URL</Label>
              <Input id="seo-og" value={value.seoDefaultOgImage} onChange={(e) => onChange('seoDefaultOgImage', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seo-news-name">Google News publication name</Label>
              <Input
                id="seo-news-name"
                value={value.seoNewsPublicationName}
                onChange={(e) => onChange('seoNewsPublicationName', e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seo-twitter">X / Twitter handle</Label>
              <Input id="seo-twitter" value={value.seoTwitterHandle} onChange={(e) => onChange('seoTwitterHandle', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seo-facebook">Facebook page URL</Label>
              <Input id="seo-facebook" value={value.seoFacebookUrl} onChange={(e) => onChange('seoFacebookUrl', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seo-instagram">Instagram URL</Label>
              <Input id="seo-instagram" value={value.seoInstagramUrl} onChange={(e) => onChange('seoInstagramUrl', e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seo-youtube">YouTube URL</Label>
              <Input id="seo-youtube" value={value.seoYoutubeUrl} onChange={(e) => onChange('seoYoutubeUrl', e.target.value)} />
            </div>
          </div>
        </CardContent>
        <CardFooter>
          <Button onClick={onSave} disabled={saving || !loaded}>
            {saving ? 'Saving…' : 'Save Changes'}
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>SEO preview</CardTitle>
          <CardDescription>
            Check what Google and social apps see for any page. Paste a URL or path such as /article/your-story.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={previewPath}
              onChange={(e) => setPreviewPath(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runPreview()}
              placeholder="/article/your-story-slug"
              aria-label="Page URL or path"
            />
            <Button onClick={runPreview} disabled={previewLoading} variant="secondary">
              {previewLoading ? 'Checking…' : 'Check'}
            </Button>
          </div>
          {previewError && <p className="text-sm text-destructive">{previewError}</p>}
          {preview && (
            <div className="space-y-3 rounded-md border p-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant={preview.status === 200 ? 'default' : 'destructive'}>HTTP {preview.status}</Badge>
                {preview.robots && (
                  <Badge variant={preview.robots.includes('noindex') ? 'destructive' : 'secondary'}>
                    {preview.robots.includes('noindex') ? 'noindex' : 'indexable'}
                  </Badge>
                )}
                {schemaTypes.map((t) => (
                  <Badge key={t} variant="outline">{t}</Badge>
                ))}
              </div>
              {preview.location ? (
                <p className="text-sm">Redirects to <code>{preview.location}</code></p>
              ) : (
                <>
                  <div>
                    <p className="truncate text-xs text-green-700">{preview.canonical}</p>
                    <p className="text-lg leading-snug text-blue-700">{preview.title}</p>
                    <p className="text-sm text-muted-foreground">{preview.description}</p>
                  </div>
                  {preview.keywords && preview.keywords.length > 0 && (
                    <p className="text-xs text-muted-foreground">Keywords: {preview.keywords.join(', ')}</p>
                  )}
                  {preview.image && (
                    <img src={preview.image} alt="Social card preview" className="max-h-40 rounded border object-cover" loading="lazy" />
                  )}
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SeoSettingsPanel;
