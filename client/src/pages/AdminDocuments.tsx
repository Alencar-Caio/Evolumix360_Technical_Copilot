/**
 * Admin Documents - Gerenciamento de Fichas Técnicas
 * Visualizar, criar, editar e fazer upload de documentos para RAG
 */

import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit2, Trash2, Upload, Download } from 'lucide-react';

interface Document {
  id: string;
  title: string;
  category: string;
  content: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
  uploadedToPinecone: boolean;
}

export default function AdminDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    content: '',
    tags: '',
  });

  // Fetch documents
  const { data: docsData, isLoading } = trpc.documents.list.useQuery();

  // Mutations
  const createMutation = trpc.documents.create.useMutation({
    onSuccess: () => {
      setFormData({ title: '', category: '', content: '', tags: '' });
      setIsOpen(false);
    },
  });

  const updateMutation = trpc.documents.update.useMutation({
    onSuccess: () => {
      setEditingId(null);
      setFormData({ title: '', category: '', content: '', tags: '' });
    },
  });

  const deleteMutation = trpc.documents.delete.useMutation();

  const uploadToPinecone = trpc.documents.uploadToPinecone.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      title: formData.title,
      category: formData.category,
      content: formData.content,
      tags: formData.tags.split(',').map((t) => t.trim()),
    };

    if (editingId) {
      await updateMutation.mutateAsync({ id: editingId, ...payload });
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleEdit = (doc: Document) => {
    setEditingId(doc.id);
    setFormData({
      title: doc.title,
      category: doc.category,
      content: doc.content,
      tags: doc.tags.join(', '),
    });
    setIsOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar este documento?')) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  const handleUploadToPinecone = async (id: string) => {
    await uploadToPinecone.mutateAsync({ documentId: id });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Gerenciamento de Documentos</h1>
        <Button onClick={() => setIsOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          Novo Documento
        </Button>
      </div>

      {/* Dialog para criar/editar */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingId ? 'Editar Documento' : 'Novo Documento'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Título</label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Ex: Ficha Técnica - Diagnóstico Químico"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Categoria</label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-md"
                required
              >
                <option value="">Selecione uma categoria</option>
                <option value="chemical">Diagnóstico Químico</option>
                <option value="hygiene">Higiene Profissional</option>
                <option value="roi">ROI e Resultados</option>
                <option value="methodology">Metodologia</option>
                <option value="case-study">Estudo de Caso</option>
                <option value="guide">Guia Técnico</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Conteúdo
              </label>
              <Textarea
                value={formData.content}
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
                placeholder="Conteúdo do documento..."
                rows={10}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Tags (separadas por vírgula)
              </label>
              <Input
                value={formData.tags}
                onChange={(e) =>
                  setFormData({ ...formData, tags: e.target.value })
                }
                placeholder="Ex: técnico, diagnóstico, segurança"
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingId ? 'Atualizar' : 'Criar'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Lista de documentos */}
      <div className="space-y-4">
        {isLoading ? (
          <Card className="p-6 text-center">Carregando documentos...</Card>
        ) : docsData?.documents?.length === 0 ? (
          <Card className="p-6 text-center text-gray-500">
            Nenhum documento criado ainda
          </Card>
        ) : (
          docsData?.documents?.map((doc: Document) => (
            <Card key={doc.id} className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold">{doc.title}</h3>
                  <p className="text-sm text-gray-500">
                    Categoria: {doc.category} • Criado em{' '}
                    {new Date(doc.createdAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <div className="flex gap-2">
                  {!doc.uploadedToPinecone && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUploadToPinecone(doc.id)}
                      className="gap-2"
                      disabled={uploadToPinecone.isPending}
                    >
                      <Upload className="w-4 h-4" />
                      Upload RAG
                    </Button>
                  )}
                  {doc.uploadedToPinecone && (
                    <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                      ✓ No RAG
                    </span>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(doc)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDelete(doc.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-700 line-clamp-3">
                  {doc.content}
                </p>
              </div>

              {doc.tags.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {doc.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
