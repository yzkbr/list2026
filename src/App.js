import React, { useState, useEffect } from 'react';
import './App.css';

// Modal para Adicionar/Editar Despesa
const Modal = ({ isOpen, closeModal, handleSubmit, expense, setLimit, isLimitModal }) => {
  const [name, setName] = useState(expense ? expense.name : '');
  const [price, setPrice] = useState(expense ? expense.price : ''); // Valor da embalagem
  const [brand, setBrand] = useState(expense ? expense.brand : '');
  const [productQuantity, setProductQuantity] = useState(expense ? expense.productQuantity : ''); // Quantidade dentro da embalagem
  const [packQuantity, setPackQuantity] = useState(expense ? expense.packQuantity : ''); // Quantidade de embalagens
  const [unit, setUnit] = useState(expense ? expense.unit : 'kg');
  const [priority, setPriority] = useState(expense ? expense.priority : false);
  const [limit, setLimitValue] = useState('');

  useEffect(() => {
    if (expense) {
      setName(expense.name);
      setPrice(expense.price);
      setBrand(expense.brand);
      setProductQuantity(expense.productQuantity);
      setPackQuantity(expense.packQuantity);
      setUnit(expense.unit);
      setPriority(expense.priority);
    }
  }, [expense]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isLimitModal) {
      setLimit(limit);
      closeModal();
    } else {
      // Cálculo do total: valor da embalagem x quantidade de embalagens
      const total = price * packQuantity; // Fórmula ajustada: preço x quantidade de embalagem
      handleSubmit({ name, price, brand, productQuantity, packQuantity, unit, priority, total });
      closeModal();
    }
  };

  return isOpen ? (
    <div className="modal">
      <div className="modal-content">
        <h2>{isLimitModal ? 'Defina seu Limite' : expense ? 'Editar Despesa' : 'Adicionar Despesa'}</h2>
        <form onSubmit={handleFormSubmit}>
          {isLimitModal ? (
            <div>
              <input
                type="number"
                placeholder="Limite de gasto"
                value={limit}
                onChange={(e) => setLimitValue(e.target.value)}
                required
              />
            </div>
          ) : (
            <>
              <input
                type="text"
                placeholder="Nome do produto"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                type="number"
                placeholder="Valor da embalagem"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Marca"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                required
              />
              <div className="quantity-section">
                <input
                  type="number"
                  placeholder="Quantidade (dentro da embalagem)"
                  value={productQuantity}
                  onChange={(e) => setProductQuantity(e.target.value)}
                  required
                />
                <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                  <option value="kg">kg</option>
                  <option value="litro">litro</option>
                  <option value="unidade">unidade</option>
                </select>
              </div>
              <div className="pack-quantity-section">
                <input
                  type="number"
                  placeholder="Quantidade de embalagens"
                  value={packQuantity}
                  onChange={(e) => setPackQuantity(e.target.value)}
                  required
                />
              </div>
              <div className="priority-section">
                <label>
                  <input
                    type="checkbox"
                    checked={priority}
                    onChange={() => setPriority(!priority)}
                  />
                  Prioridade
                </label>
              </div>
            </>
          )}

          <div className="modal-buttons">
            <button type="submit">{isLimitModal ? 'Salvar Limite' : expense ? 'Salvar' : 'Adicionar'}</button>
            <button type="button" onClick={closeModal}>
              Fechar
            </button>
          </div>
        </form>
      </div>
    </div>
  ) : null;
};

const App = () => {
  const [expenses, setExpenses] = useState([]);
  const [total, setTotal] = useState(0);
  const [limit, setLimit] = useState(1200);
  const [modalOpen, setModalOpen] = useState(false);
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);

  useEffect(() => {
    // Atualizando o total de despesas
    const totalExpense = expenses.reduce((acc, expense) => acc + parseFloat(expense.total), 0);
    setTotal(totalExpense);
  }, [expenses]);

  const handleAddExpense = (expense) => {
    if (editingExpense) {
      setExpenses(
        expenses.map((exp) => (exp.id === editingExpense.id ? { ...expense, id: editingExpense.id, total: expense.price * expense.packQuantity } : exp))
      );
      setEditingExpense(null);
    } else {
      setExpenses([...expenses, { ...expense, id: Date.now(), total: expense.price * expense.packQuantity }]);
    }
  };

  const handleEditExpense = (expense) => {
    setEditingExpense(expense);
    setModalOpen(true);
  };

  const handleDeleteExpense = (id) => {
    setExpenses(expenses.filter((expense) => expense.id !== id));
  };

  const handleLimitChange = () => {
    setLimitModalOpen(true);
  };

  const handleOpenModal = () => {
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setLimitModalOpen(false);
  };

  return (
    <div className="app">
      <div className="header">
        <h1>Despesas</h1>
        <div className="total">
          <p>Total: R${total.toFixed(2)}</p>
          <p>Limite: R${limit}</p>
          <p>Falta: R${(limit - total).toFixed(2)}</p>
        </div>
      </div>
      <div className="menu">
        <button onClick={handleLimitChange}>Meu Limite</button>
      </div>
      <div className="expenses-list">
        {expenses.map((expense) => (
          <div className="expense-item" key={expense.id}>
            <div className="expense-details">
              <p>{expense.name} - {expense.productQuantity} {expense.unit}</p>
              <p>R$ {expense.price} x {expense.packQuantity} = R$ {expense.total}</p>
            </div>
            <div className="expense-actions">
              <button onClick={() => handleEditExpense(expense)}>Editar</button>
              <button onClick={() => handleDeleteExpense(expense.id)}>Excluir</button>
            </div>
          </div>
        ))}
      </div>
      <div className="add-expense">
        <button onClick={handleOpenModal}>Adicionar Despesa</button>
      </div>

      <Modal
        isOpen={modalOpen}
        closeModal={handleCloseModal}
        handleSubmit={handleAddExpense}
        expense={editingExpense}
      />
      <Modal
        isOpen={limitModalOpen}
        closeModal={handleCloseModal}
        handleSubmit={handleAddExpense}
        isLimitModal={true}
        setLimit={setLimit}
      />
    </div>
  );
};

export default App;
